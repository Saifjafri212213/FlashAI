import { newsArchive } from './newsArchive.js';
import { createHash } from 'node:crypto';
import { FICTIONAL_NEWSROOM_STORIES } from '../data/newsroomDataset.js';
import { env } from '../config/env.js';
import type {
  NewsCategory,
  NewsLocation,
  NewsStory,
  RegionMode,
  SourceReport,
} from '../../../shared/types.js';
import { fetchPublisherPosts, fetchPublicWireArticles, type WireArticle } from './wireNewsService.js';

const regionCache: Record<
  RegionMode,
  { stories: NewsStory[] | null; wireFeeds: string[]; expiresAt: number; staleUntil: number }
> = {
  india: { stories: null, wireFeeds: [], expiresAt: 0, staleUntil: 0 },
  global: { stories: null, wireFeeds: [], expiresAt: 0, staleUntil: 0 },
};

const inFlightRefresh: Partial<Record<RegionMode, Promise<void>>> = {};

function tokenizeHeadline(text: string): Set<string> {
  const stopWords = new Set([
    'the', 'a', 'an', 'in', 'on', 'at', 'for', 'to', 'of', 'and', 'or', 'is', 'are', 'was',
    'with', 'by', 'from', 'as', 'that', 'this', 'new', 'over', 'after', 'into', 'under', 'says',
    'will', 'amid', 'more', 'than', 'about', 'what', 'need', 'know', 'live', 'india',
  ]);
  return new Set(
    text
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, ' ')
      .split(/\s+/)
      .filter((w) => w.length > 3 && !stopWords.has(w))
  );
}

function jaccardSimilarity(a: Set<string>, b: Set<string>): number {
  if (a.size === 0 || b.size === 0) return 0;
  let intersection = 0;
  for (const item of a) {
    if (b.has(item)) intersection += 1;
  }
  const union = a.size + b.size - intersection;
  return union === 0 ? 0 : intersection / union;
}

function clampSummaryWordRange(text: string, fallbackTitle: string, sourceName: string): string {
  const clean = (text || fallbackTitle).replace(/\s+/g, ' ').trim();
  const words = clean.split(' ').filter(Boolean);
  if (words.length > 80) {
    return `${words.slice(0, 74).join(' ').replace(/[.,;:]$/, '')}.`;
  }
  const punctuated = /[.!?'"”’]$/.test(clean) ? clean : `${clean}.`;
  if (words.length >= 14 && clean.toLowerCase() !== fallbackTitle.toLowerCase()) {
    return punctuated;
  }
  return `${punctuated} Live report via ${sourceName}.`;
}

function inferCategory(text: string, hint?: NewsCategory): NewsCategory {
  const lower = text.toLowerCase();
  if (/\b(startup|founder|venture|funding|coindcx|unicorn|rocket|inc42|seed round)\b/.test(lower))
    return 'Startups';
  if (/\b(ai|artificial intelligence|software|chip|semiconductor|cyber|hacker|tech|compute|nvidia|oura|meta|apple|google)\b/.test(lower))
    return 'Technology';
  if (/\b(cricket|test day|chess|gukesh|davis cup|athletics|olympic|football|tennis|match|tournament|sport)\b/.test(lower))
    return 'Sports';
  if (/\b(sensex|nifty|stock market|tata steel|opec|trade|bank|gdp|inflation|economy|finance|rbi|rupee|sebi)\b/.test(lower))
    return 'Business';
  if (/\b(india|delhi|bengaluru|mumbai|chennai|kerala|tamil nadu|maharashtra|parliament|lok sabha|supreme court|fssai|modi|rahul|vande bharat|irctc|noida)\b/.test(lower))
    return 'India';
  if (/\b(space|lunar|nasa|isro|quantum|biotech|research|science|storm|weather|rain|flood)\b/.test(lower))
    return 'Science';
  if (/\b(climate|wind|solar|emission|carbon|ocean|environment|plastic)\b/.test(lower))
    return 'Environment';
  if (/\b(election|policy|minister|charter|regulation|treaty|law|sanchez|far right|icc|trial|government|delimitation)\b/.test(lower))
    return 'Politics';
  if (/\b(film|cinema|music|actor|concert|harry styles|streaming|culture|entertainment)\b/.test(lower))
    return 'Entertainment';
  return hint || 'World';
}

function inferWireLocation(text: string, category: NewsCategory, regionTag?: RegionMode): NewsLocation {
  const lower = text.toLowerCase();
  const known: Array<[RegExp, NewsLocation]> = [
    [/(mumbai|maharashtra|sensex|bse|tata steel)/, { country: 'India', city: 'Mumbai', lat: 19.076, lng: 72.8777, precision: 'city', confirmed: true }],
    [/(bengaluru|karnataka|belagavi)/, { country: 'India', city: 'Bengaluru', lat: 12.9716, lng: 77.5946, precision: 'city', confirmed: true }],
    [/(chennai|tamil nadu|marina)/, { country: 'India', city: 'Chennai', lat: 13.0827, lng: 80.2707, precision: 'city', confirmed: true }],
    [/(kerala|ernakulam|kochi|kannur)/, { country: 'India', city: 'Kochi', lat: 9.9312, lng: 76.2673, precision: 'city', confirmed: true }],
    [/(noida|uttar pradesh|delhi|lok sabha|parliament|supreme court|fssai)/, { country: 'India', city: 'New Delhi', lat: 28.6139, lng: 77.209, precision: 'city', confirmed: true }],
    [/(hyderabad|telangana)/, { country: 'India', city: 'Hyderabad', lat: 17.385, lng: 78.4867, precision: 'city', confirmed: true }],
    [/(kolkata|calcutta|west bengal)/, { country: 'India', city: 'Kolkata', lat: 22.5726, lng: 88.3639, precision: 'city', confirmed: true }],
    [/(india|bharat|modi|rahul|rbi|irctc|nifty)/, { country: 'India', city: 'New Delhi', lat: 28.6139, lng: 77.209, precision: 'country', confirmed: true }],
    [/(spain|madrid|sanchez)/, { country: 'Spain', city: 'Madrid', lat: 40.4168, lng: -3.7038, precision: 'city', confirmed: true }],
    [/(greece|crete)/, { country: 'Greece', city: 'Heraklion', lat: 35.3387, lng: 25.1442, precision: 'country', confirmed: true }],
    [/(china|beijing)/, { country: 'China', city: 'Beijing', lat: 39.9042, lng: 116.4074, precision: 'country', confirmed: true }],
    [/(israel|gaza|tel aviv|jerusalem|lebanon)/, { country: 'Middle East', city: 'Jerusalem', lat: 31.7683, lng: 35.2137, precision: 'country', confirmed: true }],
    [/(yemen|aden|houthi)/, { country: 'Yemen', city: 'Aden', lat: 12.7855, lng: 45.0187, precision: 'city', confirmed: true }],
    [/(u\.s\.|united states|california|denver|washington|congress)/, { country: 'United States', city: 'Washington, D.C.', lat: 38.9072, lng: -77.0369, precision: 'country', confirmed: true }],
    [/(uk|britain|london|scotland|highlands)/, { country: 'United Kingdom', city: 'London', lat: 51.5072, lng: -0.1276, precision: 'country', confirmed: true }],
  ];
  for (const [pattern, loc] of known) {
    if (pattern.test(lower)) return loc;
  }
  if (category === 'India' || regionTag === 'india') {
    return { country: 'India', city: 'New Delhi', lat: 28.6139, lng: 77.209, precision: 'country', confirmed: true };
  }
  return { country: 'Global', city: 'Geneva', lat: 46.2044, lng: 6.1432, precision: 'country', confirmed: false };
}

function getCategoryCoverFallback(category: NewsCategory): string {
  const map: Record<NewsCategory, string> = {
    Technology: '/covers/ai-regulation.webp',
    India: '/covers/india-semiconductor.webp',
    World: '/covers/world-diplomacy.webp',
    Business: '/covers/upi-fintech.webp',
    Science: '/covers/space-lunar.webp',
    Sports: '/covers/sports-athletics.webp',
    Politics: '/covers/parliament-policy.webp',
    Environment: '/covers/climate-grid.webp',
    Startups: '/covers/startup-ev.webp',
    Entertainment: '/covers/cinema-tech.webp',
  };
  return map[category] || '/covers/world-diplomacy.webp';
}

export function clusterExternalArticles(
  articles: WireArticle[],
  regionMode: RegionMode = 'india'
): NewsStory[] {
  const clusters: Array<{ lead: WireArticle; members: WireArticle[]; tokens: Set<string> }> = [];

  for (const article of new Map(articles.map(item => [item.url, item])).values()) {
    const tokens = tokenizeHeadline(article.title);
    const match = clusters.find((c) => jaccardSimilarity(c.tokens, tokens) >= 0.34);
    if (match) {
      match.members.push(article);
    } else {
      clusters.push({ lead: article, members: [article], tokens });
    }
  }

  return clusters.map((cluster) => {
    const leadWithImg = cluster.members.find((m) => Boolean(m.image)) || cluster.lead;
    const lead = cluster.lead;
    const category = inferCategory(`${lead.title} ${lead.description}`, lead.categoryHint);
    const id = `wire-${regionMode}-${createHash('sha256').update(lead.url).digest('hex').slice(0, 24)}`;
    const sources: SourceReport[] = cluster.members.map((m, mIdx) => ({
      id: `${id}-src-${mIdx + 1}`,
      publisher: m.source.name,
      publisherType: 'wire',
      headline: m.title,
      angle: m.description || 'Wire report',
      emphasis: m.description || m.title,
      claims: [m.title],
      publishedAt: m.publishedAt || new Date().toISOString(),
      url: m.url,
      isDemoSource: false,
    }));

    const summary = clampSummaryWordRange(
      lead.description || lead.content || '',
      lead.title,
      lead.source.name
    );

    const uniquePublishers = Array.from(new Set(cluster.members.map((m) => m.source.name)));
    const isIndiaStory =
      lead.regionTag === 'india' ||
      category === 'India' ||
      /\b(india|indian|delhi|mumbai|bengaluru|sensex|nifty|lok sabha|rbi|modi|rahul|gukesh)\b/i.test(
        `${lead.title} ${lead.description}`
      );
    const baseScore = 72 + uniquePublishers.length * 8 + (regionMode === 'india' && isIndiaStory ? 7 : 0);

    return {
      id,
      clusterId: `cluster-${id}`,
      headline: lead.title,
      summary,
      publisherBodyAvailable: Boolean(lead.content && (lead.source.name === 'Akashvani News' || lead.content !== lead.description)),
      deepOverview: (lead.content || lead.description || lead.title).trim(),
      keyTakeaways: [lead.description || lead.title],
      category,
      tags: Array.from(
        new Set([category, ...(isIndiaStory ? ['India'] : []), ...uniquePublishers, 'Live Wire'])
      ),
      imageUrl: leadWithImg.image || getCategoryCoverFallback(category),
      publisher: lead.source.name,
      originalLanguage: 'en',
      publishedAt: lead.publishedAt || new Date().toISOString(),
      url: lead.url,
      isDemoData: false,
      importance: {
        score: Math.min(97, baseScore),
        tier: uniquePublishers.length > 1 || isIndiaStory ? 'critical' : 'high',
        criteria: [
          `${cluster.members.length} live wire dispatch(es) from ${uniquePublishers.join(', ')}`,
          isIndiaStory ? 'India-First Priority Wire' : `Category: ${category}`,
        ],
      },
      location: inferWireLocation(`${lead.title} ${lead.description}`, category, lead.regionTag),
      mergedSourceCount: cluster.members.length,
      sources,
      sharedFacts: Array.from(new Set(cluster.members.map((m) => m.description || m.title))).slice(0, 3),
      differingPerspectives: cluster.members.map((m) => `${m.source.name}: "${m.title}"`),
      unknowns: [
        'Primary official transcripts and secondary independent confirmations may update as the wire story develops.',
      ],
      timeline: cluster.members.map((m, mIdx) => ({
        id: `${id}-tl-${mIdx + 1}`,
        timestamp: m.publishedAt || new Date().toISOString(),
        phase: mIdx === 0 ? 'first-report' : 'update',
        title: `${m.source.name} wire dispatch`,
        detail: m.title,
        sourcePublisher: m.source.name,
        sourceUrl: m.url,
      })),
      claims: [
        {
          id: `${id}-cl-1`,
          claim: lead.title,
          sourcePublisher: lead.source.name,
          status: 'unverified',
          evidenceNote:
            uniquePublishers.length > 1
              ? `Related headlines from ${uniquePublishers.length} publisher feeds (${uniquePublishers.join(', ')}).`
              : `Single live wire dispatch from ${lead.source.name}; awaiting secondary confirmation.`,
          updatedAt: lead.publishedAt || new Date().toISOString(),
        },
      ],
      rippleEffect: [],
      glossary: [],
      relatedStoryIds: [],
      translations: {},
    };
  });
}

export function getActiveNewsProvider():
  | 'wire'
  | 'gnews'
  | 'newsapi'
  | 'newsdata'
  | 'worldnews'
  | 'demo' {
  if (env.newsProvider === 'demo') return 'demo';
  if ((env.newsProvider === 'gnews' || env.newsProvider === 'auto') && env.gnewsApiKey) {
    return 'gnews';
  }
  if ((env.newsProvider === 'newsapi' || env.newsProvider === 'auto') && env.newsApiKey) {
    return 'newsapi';
  }
  if ((env.newsProvider === 'newsdata' || env.newsProvider === 'auto') && env.newsDataApiKey) {
    return 'newsdata';
  }
  if ((env.newsProvider === 'worldnews' || env.newsProvider === 'auto') && env.worldNewsApiKey) {
    return 'worldnews';
  }
  if (env.nodeEnv === 'test' && env.newsProvider === 'auto') {
    return 'demo';
  }
  return 'wire';
}

export function getActiveWireFeeds(regionMode: RegionMode = 'india'): string[] {
  return regionCache[regionMode].wireFeeds;
}

async function fetchLiveFromProvider(
  regionMode: RegionMode
): Promise<{ stories: NewsStory[]; feeds: string[] } | null> {
  const provider = getActiveNewsProvider();
  if (provider === 'demo') return null;

  try {
    if (provider === 'gnews') {
      const countryParam = regionMode === 'india' ? '&country=in' : '';
      const url = `https://gnews.io/api/v4/top-headlines?lang=en${countryParam}&max=14&apikey=${encodeURIComponent(env.gnewsApiKey)}`;
      const res = await fetch(url, { signal: AbortSignal.timeout(5000) });
      if (!res.ok) return null;
      const json = (await res.json()) as { articles?: WireArticle[] };
      if (!json.articles || json.articles.length === 0) return null;
      return {
        stories: clusterExternalArticles(json.articles, regionMode),
        feeds: ['GNews API'],
      };
    }

    if (provider === 'newsapi') {
      const countryParam = regionMode === 'india' ? '&country=in' : '&language=en';
      const url = `https://newsapi.org/v2/top-headlines?pageSize=15${countryParam}&apiKey=${encodeURIComponent(env.newsApiKey)}`;
      const res = await fetch(url, { signal: AbortSignal.timeout(5000) });
      if (!res.ok) return null;
      const json = (await res.json()) as {
        articles?: Array<{
          title: string;
          description: string;
          content?: string;
          url: string;
          urlToImage?: string;
          publishedAt: string;
          source?: { name?: string };
        }>;
      };
      if (!json.articles || json.articles.length === 0) return null;
      return {
        stories: clusterExternalArticles(
          json.articles
            .filter((a) => a.title && a.url)
            .map((a) => ({
              title: a.title,
              description: a.description || a.title,
              content: a.content,
              url: a.url,
              image: a.urlToImage,
              publishedAt: a.publishedAt,
              source: { name: a.source?.name || 'NewsAPI Wire' },
              regionTag: regionMode,
            })),
          regionMode
        ),
        feeds: ['NewsAPI.org'],
      };
    }

    if (provider === 'newsdata') {
      const countryParam = regionMode === 'india' ? '&country=in' : '';
      const url = `https://newsdata.io/api/1/latest?language=en${countryParam}&apikey=${encodeURIComponent(env.newsDataApiKey)}`;
      const res = await fetch(url, { signal: AbortSignal.timeout(5000) });
      if (!res.ok) return null;
      const json = (await res.json()) as {
        results?: Array<{
          title: string;
          description?: string;
          link: string;
          image_url?: string;
          pubDate?: string;
          source_name?: string;
        }>;
      };
      if (!json.results || json.results.length === 0) return null;
      return {
        stories: clusterExternalArticles(
          json.results
            .filter((r) => r.title && r.link)
            .map((r) => ({
              title: r.title,
              description: r.description || r.title,
              url: r.link,
              image: r.image_url,
              publishedAt: r.pubDate ? new Date(r.pubDate).toISOString() : new Date().toISOString(),
              source: { name: r.source_name || 'NewsData Wire' },
              regionTag: regionMode,
            })),
          regionMode
        ),
        feeds: ['NewsData.io'],
      };
    }

    if (provider === 'worldnews') {
      const countries = regionMode === 'india' ? 'in' : 'in,us,gb';
      const url = `https://api.worldnewsapi.com/top-news?source-country=${countries}&language=en&api-key=${encodeURIComponent(env.worldNewsApiKey)}`;
      const res = await fetch(url, { signal: AbortSignal.timeout(5000) });
      if (!res.ok) return null;
      const json = (await res.json()) as {
        top_news?: Array<{
          news?: Array<{
            title: string;
            summary?: string;
            text?: string;
            url: string;
            image?: string;
            publish_date?: string;
            author?: string;
          }>;
        }>;
      };
      const flat = (json.top_news || []).flatMap((g) => g.news || []);
      if (flat.length === 0) return null;
      return {
        stories: clusterExternalArticles(
          flat
            .filter((n) => n.title && n.url)
            .map((n) => ({
              title: n.title,
              description: n.summary || n.text || n.title,
              url: n.url,
              image: n.image,
              publishedAt: n.publish_date
                ? new Date(n.publish_date).toISOString()
                : new Date().toISOString(),
              source: { name: n.author || 'WorldNews Wire' },
              regionTag: regionMode,
            })),
          regionMode
        ),
        feeds: ['WorldNewsAPI'],
      };
    }

    if (provider === 'wire') {
      const { articles, activeFeeds } = await fetchPublicWireArticles(regionMode);
      if (articles.length === 0) return null;
      const clustered = clusterExternalArticles(articles, regionMode)
        .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));
      return { stories: clustered, feeds: activeFeeds };
    }
  } catch {
    return null;
  }
  return null;
}

function sortDemoStoriesByRegion(regionMode: RegionMode): NewsStory[] {
  if (regionMode === 'global') return FICTIONAL_NEWSROOM_STORIES;
  return [...FICTIONAL_NEWSROOM_STORIES].sort((a, b) => {
    const aInd = a.location.country === 'India' || a.category === 'India' || a.tags.includes('India') ? 1 : 0;
    const bInd = b.location.country === 'India' || b.category === 'India' || b.tags.includes('India') ? 1 : 0;
    if (bInd !== aInd) return bInd - aInd;
    return b.importance.score - a.importance.score;
  });
}

function refreshRegionCache(regionMode: RegionMode): Promise<void> {
  if (!inFlightRefresh[regionMode]) {
    inFlightRefresh[regionMode] = (async () => {
      try {
        const live = await fetchLiveFromProvider(regionMode);
        if (live && live.stories.length > 0) {
          const now = Date.now();
          regionCache[regionMode] = {
            stories: live.stories,
            wireFeeds: live.feeds,
            expiresAt: now + 3 * 60 * 1000,
            staleUntil: now + 20 * 60 * 1000,
          };
          await newsArchive.save(live.stories).catch(error => console.warn('[News archive] Save failed:', error));
        }
      } finally {
        delete inFlightRefresh[regionMode];
      }
    })();
  }
  return inFlightRefresh[regionMode]!;
}

export async function warmWireCaches(): Promise<void> {
  if (getActiveNewsProvider() === 'demo') return;
  await refreshRegionCache('india');
  await refreshRegionCache('global');
}

export async function getAllStories(
  forceRefresh = false,
  regionMode: RegionMode = 'india'
): Promise<{
  stories: NewsStory[];
  provider: 'wire' | 'gnews' | 'newsapi' | 'newsdata' | 'worldnews' | 'demo';
  wireFeedsActive: string[];
}> {
  const provider = getActiveNewsProvider();
  const demoStories = sortDemoStoriesByRegion(regionMode);

  if (provider !== 'demo') {
    const now = Date.now();
    const slot = regionCache[regionMode];
    if (!forceRefresh && slot.stories && now < slot.staleUntil) {
      if (now >= slot.expiresAt) {
        // Stale-While-Revalidate: respond in <3ms immediately while updating RSS in background
        void refreshRegionCache(regionMode);
      }
      return {
        stories: slot.stories,
        provider,
        wireFeedsActive: slot.wireFeeds,
      };
    }

    await refreshRegionCache(regionMode);
    const updated = regionCache[regionMode];
    if (updated.stories && Date.now() < updated.staleUntil && updated.stories.length > 0) {
      return {
        stories: updated.stories,
        provider,
        wireFeedsActive: updated.wireFeeds,
      };
    }
  }
  return { stories: provider === 'demo' ? demoStories : [], provider, wireFeedsActive: [] };
}

export async function getWireStories(
  forceRefresh = false,
  regionMode: RegionMode = 'india'
): Promise<{
  stories: NewsStory[];
  provider: string;
  activeFeeds: string[];
}> {
  const { stories, provider, wireFeedsActive } = await getAllStories(forceRefresh, regionMode);
  const wireOnly = stories.filter((s) => !s.isDemoData);
  return {
    stories: wireOnly,
    provider,
    activeFeeds: wireFeedsActive,
  };
}

const archiveStories = new Map<string, NewsStory>();

const recentSearches = new Map<string, { expires: number; result: Promise<NewsStory[]> }>();

export function searchPublisherArchive(query: string): Promise<NewsStory[]> {
  const key = query.trim().toLowerCase();
  if (!key || getActiveNewsProvider() === 'demo') return Promise.resolve([]);
  const cached = recentSearches.get(key);
  if (cached && cached.expires > Date.now()) return cached.result;
  const result = loadPublisherResults(key);
  recentSearches.set(key, { expires: Date.now() + 90_000, result });
  if (recentSearches.size > 100) recentSearches.delete(recentSearches.keys().next().value!);
  return result;
}

async function loadPublisherResults(query: string): Promise<NewsStory[]> {
  if (getActiveNewsProvider() === 'demo' || !query.trim()) return [];
  const batches = await Promise.all([
    fetchPublisherPosts(query).catch(() => []),
    fetchPublisherPosts(query, 'ThePrint').catch(() => []),
  ]);
  // Preserve each original publisher's body and URL for attribution.
  const stories = batches.flat().flatMap(post => clusterExternalArticles([post]));
  for (const story of stories) {
    archiveStories.set(story.id, story);
    if (archiveStories.size > 500) archiveStories.delete(archiveStories.keys().next().value!);
  }
  await newsArchive.save(stories).catch(error => console.warn('[News archive] Save failed:', error));
  return stories;
}

export async function getStoryById(id: string): Promise<NewsStory | undefined> {
  const archived = archiveStories.get(id);
  if (archived) return archived;
  if (getActiveNewsProvider() !== 'demo') {
    const saved = await newsArchive.get(id).catch(() => undefined);
    if (saved) return saved;
  }
  if (id.startsWith('story-')) return FICTIONAL_NEWSROOM_STORIES.find(s => s.id === id);
  const indiaRes = await getAllStories(false, 'india');
  const foundIndia = indiaRes.stories.find((s) => s.id === id);
  if (foundIndia) return foundIndia;

  if (regionCache.global.stories) {
    const cachedGlobal = regionCache.global.stories.find((s) => s.id === id);
    if (cachedGlobal) return cachedGlobal;
  }

  if (id.startsWith('wire-global-')) {
    const globalRes = await getAllStories(false, 'global');
    const foundGlobal = globalRes.stories.find((s) => s.id === id);
    if (foundGlobal) return foundGlobal;
  }

  return undefined;
}

export async function getAllStoriesMergedForAgent(selectedStoryId?: string): Promise<NewsStory[]> {
  const indiaRes = await getAllStories(false, 'india');
  const byId = new Map<string, NewsStory>();

  for (const s of indiaRes.stories) {
    byId.set(s.id, s);
  }
  for (const s of regionCache.global.stories || []) {
    if (!byId.has(s.id)) byId.set(s.id, s);
  }

  if (selectedStoryId && !byId.has(selectedStoryId)) {
    const resolved = await getStoryById(selectedStoryId);
    if (resolved && (!resolved.isDemoData || getActiveNewsProvider() === 'demo')) {
      byId.set(resolved.id, resolved);
    }
  }

  return Array.from(byId.values());
}

export async function queryStories(params: {
  category?: string;
  q?: string;
  source?: 'all' | 'wire' | 'demo';
  regionMode?: RegionMode;
  interests?: string[];
  mutedTopics?: string[];
  refresh?: boolean;
}): Promise<{
  stories: NewsStory[];
  provider: 'wire' | 'gnews' | 'newsapi' | 'newsdata' | 'worldnews' | 'demo';
  wireFeedsActive: string[];
}> {
  const regionMode = params.regionMode ?? 'india';
  const { stories, provider, wireFeedsActive } = await getAllStories(
    Boolean(params.refresh),
    regionMode
  );
  let filtered = params.source === 'demo' ? sortDemoStoriesByRegion(regionMode) : [...stories];
  const archiveMatchIds = new Set<string>();
  if (provider !== 'demo' && params.source !== 'demo' && params.q?.trim()) {
    const archived = await newsArchive.search({ q: params.q, limit: 100 }).catch(() => []);
    const merged = new Map(filtered.map(story => [story.id, story]));
    for (const story of archived) {
      archiveMatchIds.add(story.id);
      if (!merged.has(story.id)) merged.set(story.id, story);
    }
    filtered = [...merged.values()];
  }

  if (params.source === 'wire') {
    filtered = filtered.filter((s) => !s.isDemoData);
  } else if (params.source === 'demo') {
    filtered = filtered.filter((s) => s.isDemoData);
  }

  if (params.mutedTopics && params.mutedTopics.length > 0) {
    const mutedLower = params.mutedTopics.map((m) => m.toLowerCase());
    filtered = filtered.filter(
      (s) =>
        !mutedLower.some(
          (m) =>
            s.category.toLowerCase().includes(m) ||
            s.tags.some((t) => t.toLowerCase().includes(m)) ||
            s.headline.toLowerCase().includes(m)
        )
    );
  }

  if (params.category && params.category !== 'All' && params.category !== 'For You') {
    const catLower = params.category.toLowerCase();
    filtered = filtered.filter(
      (s) =>
        s.category.toLowerCase() === catLower ||
        s.tags.some((t) => t.toLowerCase() === catLower)
    );
  } else if (params.category === 'For You' && params.interests && params.interests.length > 0) {
    const interestSet = new Set(params.interests.map((i) => i.toLowerCase()));
    filtered.sort((a, b) => {
      const aMatch =
        interestSet.has(a.category.toLowerCase()) ||
          a.tags.some((t) => interestSet.has(t.toLowerCase()))
          ? 1
          : 0;
      const bMatch =
        interestSet.has(b.category.toLowerCase()) ||
          b.tags.some((t) => interestSet.has(t.toLowerCase()))
          ? 1
          : 0;
      if (bMatch !== aMatch) return bMatch - aMatch;
      return b.importance.score - a.importance.score;
    });
  }

  if (params.q && params.q.trim().length > 0) {
    const q = params.q.trim().toLowerCase();
    filtered = filtered.filter((s) => {
      const haystack = [
        s.headline,
        s.summary,
        s.category,
        s.publisher,
        s.location.city,
        s.location.country,
        ...s.tags,
      ]
        .join(' ')
        .toLowerCase();
      return archiveMatchIds.has(s.id) || haystack.includes(q);
    });
  }

  return { stories: filtered, provider, wireFeedsActive };
}

export async function getTrendingIntelligence(regionMode: RegionMode = 'india') {
  const { stories, provider } = await getAllStories(false, regionMode);
  const tagCounts = new Map<string, { count: number; storyIds: string[]; sources: number }>();

  for (const story of stories) {
    for (const tag of story.tags) {
      const existing = tagCounts.get(tag) || { count: 0, storyIds: [], sources: 0 };
      existing.count += 1;
      existing.sources += story.mergedSourceCount;
      existing.storyIds.push(story.id);
      tagCounts.set(tag, existing);
    }
  }

  const topics = Array.from(tagCounts.entries())
    .map(([topic, info]) => ({
      topic,
      storyCount: info.count,
      totalMergedReports: info.sources,
      storyIds: info.storyIds,
      basis: `${info.count} story cluster(s), ${info.sources} merged report(s)`,
    }))
    .sort((a, b) => b.totalMergedReports - a.totalMergedReports)
    .slice(0, 10);

  const topStories = [...stories]
    .sort((a, b) => b.importance.score - a.importance.score)
    .slice(0, 5);

  return { provider, topics, topStories };
}

export async function getNewsMapMarkers(category?: string, regionMode: RegionMode = 'india') {
  const { stories, provider } = await queryStories({ category, regionMode });
  return {
    provider,
    markers: stories
      .filter((s) => s.location.confirmed)
      .map((s) => ({
        storyId: s.id,
        headline: s.headline,
        summary: s.summary,
        category: s.category,
        publisher: s.publisher,
        publishedAt: s.publishedAt,
        mergedSourceCount: s.mergedSourceCount,
        location: s.location,
        url: s.url,
      })),
  };
}

export async function getNewsGraphData(focusStoryId?: string) {
  const { stories, provider } = await getAllStories(false, 'india');
  const targetStories = focusStoryId
    ? stories.filter(
      (s) =>
        s.id === focusStoryId ||
        s.relatedStoryIds.includes(focusStoryId) ||
        stories.find((f) => f.id === focusStoryId)?.relatedStoryIds.includes(s.id)
    )
    : stories.slice(0, 7);

  const nodes: Array<{
    id: string;
    kind: 'story' | 'topic' | 'location';
    label: string;
    storyId?: string;
    category?: NewsCategory;
    detail?: string;
  }> = [];
  const edges: Array<{
    id: string;
    source: string;
    target: string;
    relation: 'covered-topic' | 'occurred-in' | 'related-story';
  }> = [];

  const seenNodeIds = new Set<string>();

  for (const story of targetStories) {
    const storyNodeId = `story:${story.id}`;
    if (!seenNodeIds.has(storyNodeId)) {
      seenNodeIds.add(storyNodeId);
      nodes.push({
        id: storyNodeId,
        kind: 'story',
        label: story.headline.length > 56 ? `${story.headline.slice(0, 53)}...` : story.headline,
        storyId: story.id,
        category: story.category,
        detail: `${story.mergedSourceCount} source(s) • ${story.location.city}, ${story.location.country}`,
      });
    }

    const locNodeId = `loc:${story.location.country}`;
    if (!seenNodeIds.has(locNodeId)) {
      seenNodeIds.add(locNodeId);
      nodes.push({
        id: locNodeId,
        kind: 'location',
        label: story.location.country,
        detail: `Confirmed event location (${story.location.city})`,
      });
    }
    edges.push({
      id: `edge-${storyNodeId}-${locNodeId}`,
      source: storyNodeId,
      target: locNodeId,
      relation: 'occurred-in',
    });

    for (const tag of story.tags.slice(0, 2)) {
      const topicNodeId = `topic:${tag}`;
      if (!seenNodeIds.has(topicNodeId)) {
        seenNodeIds.add(topicNodeId);
        nodes.push({
          id: topicNodeId,
          kind: 'topic',
          label: tag,
          detail: 'Connected topic across reporting clusters',
        });
      }
      edges.push({
        id: `edge-${storyNodeId}-${topicNodeId}`,
        source: storyNodeId,
        target: topicNodeId,
        relation: 'covered-topic',
      });
    }

    for (const relId of story.relatedStoryIds) {
      if (targetStories.some((t) => t.id === relId) && story.id < relId) {
        edges.push({
          id: `edge-rel-${story.id}-${relId}`,
          source: storyNodeId,
          target: `story:${relId}`,
          relation: 'related-story',
        });
      }
    }
  }

  return { provider, nodes, edges };
}
