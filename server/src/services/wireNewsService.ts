import type { NewsCategory, RegionMode } from '../../../shared/types.js';

export interface WireArticle {
  title: string;
  description: string;
  content?: string;
  url: string;
  image?: string;
  publishedAt: string;
  source: { name: string; url?: string };
  categoryHint?: NewsCategory;
  regionTag?: RegionMode;
}

export interface WireFeedSource {
  id: string;
  name: string;
  url: string;
  categoryHint?: NewsCategory;
  region: RegionMode;
  includeInIndiaEdition?: boolean;
}

export const PUBLIC_WIRE_FEEDS: WireFeedSource[] = [
  // India-First National, Policy, Tech, Business, Startup & Sports Wires
  {
    id: 'thehindu-india',
    name: 'The Hindu',
    url: 'https://www.thehindu.com/news/national/feeder/default.rss',
    categoryHint: 'India',
    region: 'india',
  },
  {
    id: 'indianexpress-india',
    name: 'The Indian Express',
    url: 'https://indianexpress.com/feed/',
    categoryHint: 'India',
    region: 'india',
  },
  {
    id: 'livemint-news',
    name: 'LiveMint',
    url: 'https://www.livemint.com/rss/news',
    categoryHint: 'India',
    region: 'india',
  },
  {
    id: 'thehindu-business',
    name: 'The Hindu Business',
    url: 'https://www.thehindu.com/business/feeder/default.rss',
    categoryHint: 'Business',
    region: 'india',
  },
  {
    id: 'thehindu-tech',
    name: 'The Hindu Sci-Tech',
    url: 'https://www.thehindu.com/sci-tech/technology/feeder/default.rss',
    categoryHint: 'Technology',
    region: 'india',
  },
  {
    id: 'inc42-startups',
    name: 'Inc42',
    url: 'https://inc42.com/feed/',
    categoryHint: 'Startups',
    region: 'india',
  },
  {
    id: 'thehindu-sport',
    name: 'The Hindu Sport',
    url: 'https://www.thehindu.com/sport/feeder/default.rss',
    categoryHint: 'Sports',
    region: 'india',
  },
  // Global Context Wires
  {
    id: 'bbc-world',
    includeInIndiaEdition: true,
    name: 'BBC News',
    url: 'https://feeds.bbci.co.uk/news/world/rss.xml',
    categoryHint: 'World',
    region: 'global',
  },
  {
    id: 'bbc-tech',
    includeInIndiaEdition: true,
    name: 'BBC Technology',
    url: 'https://feeds.bbci.co.uk/news/technology/rss.xml',
    categoryHint: 'Technology',
    region: 'global',
  },
  {
    id: 'npr-news',
    name: 'NPR News',
    url: 'https://feeds.npr.org/1001/rss.xml',
    categoryHint: 'World',
    region: 'global',
  },
  {
    id: 'aljazeera-world',
    includeInIndiaEdition: true,
    name: 'Al Jazeera',
    url: 'https://www.aljazeera.com/xml/rss/all.xml',
    categoryHint: 'World',
    region: 'global',
  },
];

export function decodeHtmlEntities(input: string): string {
  const unescaped = input
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/&amp;/g, '&')
    .replace(/&#(\d+);/g, (_m, dec) => {
      const code = Number(dec);
      return Number.isFinite(code) && code > 0 ? String.fromCodePoint(code) : '';
    })
    .replace(/&#x([0-9a-fA-F]+);/g, (_m, hex) => {
      const code = Number.parseInt(hex, 16);
      return Number.isFinite(code) && code > 0 ? String.fromCodePoint(code) : '';
    })
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&lsquo;|&rsquo;/g, "'")
    .replace(/&ldquo;|&rdquo;/g, '"')
    .replace(/&ndash;/g, '–')
    .replace(/&mdash;/g, '—')
    .replace(/&hellip;/g, '...')
    .replace(/&nbsp;/g, ' ');
  return unescaped
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function extractTag(block: string, tagName: string): string {
  const escaped = tagName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const match = block.match(new RegExp(`<${escaped}[^>]*>([\\s\\S]*?)<\\/${escaped}>`, 'i'));
  return match ? match[1].trim() : '';
}

function extractImageFromItem(rawItem: string): string | undefined {
  const mediaMatches = [
    ...rawItem.matchAll(/<(?:media:content|media:thumbnail|enclosure)[^>]+url=["']([^"']+)["'][^>]*>/gi),
  ];
  for (const m of mediaMatches) {
    const candidate = m[1];
    if (candidate && !/pixel|tracker|logo|favicon/i.test(candidate)) {
      if (candidate.includes('ichef.bbci.co.uk/ace/standard/240/')) {
        return candidate.replace('/ace/standard/240/', '/ace/standard/800/');
      }
      return candidate;
    }
  }

  const imgMatches = [...rawItem.matchAll(/<img[^>]+src=["']([^"']+)["'][^>]*>/gi)];
  for (const m of imgMatches) {
    const src = m[1];
    if (
      src &&
      /^https?:\/\//i.test(src) &&
      !/npr-rss-pixel|tracking|analytics|1x1|spacer|feedburner/i.test(src)
    ) {
      return src;
    }
  }
  return undefined;
}

export function parseRssItems(xml: string, source: WireFeedSource): WireArticle[] {
  const items = [...xml.matchAll(/<item\b[^>]*>([\s\S]*?)<\/item>/gi)];
  const results: WireArticle[] = [];

  for (const match of items.slice(0, 8)) {
    const block = match[1];
    const title = decodeHtmlEntities(extractTag(block, 'title'));
    const rawLink = decodeHtmlEntities(extractTag(block, 'link'));
    const rawDesc =
      decodeHtmlEntities(extractTag(block, 'description')) ||
      decodeHtmlEntities(extractTag(block, 'content:encoded'));
    const rawDate = decodeHtmlEntities(extractTag(block, 'pubDate'));

    if (!title || !rawLink || !/^https?:\/\//i.test(rawLink)) continue;

    const date = new Date(rawDate);
    if (!Number.isFinite(date.getTime())) continue;
    const publishedAt = date.toISOString();

    const image = extractImageFromItem(block);

    results.push({
      title,
      description: rawDesc || title,
      content: decodeHtmlEntities(extractTag(block, 'content:encoded')) || rawDesc || title,
      url: rawLink,
      image,
      publishedAt,
      source: { name: source.name, url: rawLink },
      categoryHint: source.categoryHint,
      regionTag: source.region,
    });
  }

  return results;
}

// Akashvani publishes article bodies through its public WordPress posts endpoint.
export async function fetchPublisherPosts(search?: string, publisher: 'Akashvani News' | 'ThePrint' = 'Akashvani News'): Promise<WireArticle[]> {
  const hostname = publisher === 'ThePrint' ? 'theprint.in' : 'newsonair.gov.in';
  const url = new URL('/wp-json/wp/v2/posts', 'https://' + hostname);
  url.search = new URLSearchParams({ lang: 'en', per_page: '20',
    _fields: 'title,link,content,excerpt,date_gmt' }).toString();
  if (search) url.searchParams.set('search', search);
  const response = await fetch(url, { signal: AbortSignal.timeout(search ? 2300 : 6500) });
  if (!response.ok) return [];
  const posts: Array<{ title?: { rendered: string }; excerpt?: { rendered: string };
    content?: { rendered: string; protected?: boolean }; link: string; date_gmt: string }> = await response.json();
  return posts.flatMap(post => {
    const title = decodeHtmlEntities(post.title?.rendered || '');
    const date = new Date(post.date_gmt + 'Z');
    if (!title || !post.link?.startsWith('https://' + hostname + '/')
      || post.content?.protected || !Number.isFinite(date.getTime())) return [];
    const html = (post.content?.rendered || '').replace(/<(script|style|aside|nav|footer)\b[^>]*>[\s\S]*?<\/\1>/gi, '');
    const paragraphs = html.split(/<\/p>/i)
      .map(decodeHtmlEntities).filter(p => p && !/^(?:also read|subscribe|read more|follow us)\b/i.test(p));
    return [{ title, description: paragraphs[0] || decodeHtmlEntities(post.excerpt?.rendered || title),
      content: paragraphs.join('\n\n'), url: post.link, source: { name: publisher },
      publishedAt: date.toISOString(), regionTag: 'india' as const }];
  });
}

export async function fetchPublicWireArticles(regionMode: RegionMode = 'india'): Promise<{
  articles: WireArticle[];
  activeFeeds: string[];
}> {
  const orderedFeeds =
    regionMode === 'india'
      ? [
          ...PUBLIC_WIRE_FEEDS.filter((f) => f.region === 'india'),
          ...PUBLIC_WIRE_FEEDS.filter((f) => f.includeInIndiaEdition),
        ]
      : [
          ...PUBLIC_WIRE_FEEDS.filter((f) => f.region === 'global'),
          ...PUBLIC_WIRE_FEEDS.filter((f) => f.region === 'india').slice(0, 3),
        ];

  const officialNews = fetchPublisherPosts().catch(() => []);
  const settled = await Promise.allSettled(
    orderedFeeds.map(async (feed) => {
      const res = await fetch(feed.url, {
        headers: { 'User-Agent': 'FlashAI-WireReader/1.0' },
        signal: AbortSignal.timeout(4500),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const xml = await res.text();
      return { feed, items: parseRssItems(xml, feed) };
    })
  );

  const articles: WireArticle[] = await officialNews;
  const activeFeeds: string[] = articles.length ? ['Akashvani News'] : [];

  for (const r of settled) {
    if (r.status === 'fulfilled' && r.value.items.length > 0) {
      activeFeeds.push(r.value.feed.name);
      articles.push(...r.value.items);
    }
  }

  articles.sort((a, b) => {
    const aRegion = a.regionTag === regionMode ? 1 : 0;
    const bRegion = b.regionTag === regionMode ? 1 : 0;
    if (bRegion !== aRegion) return bRegion - aRegion;
    return new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime();
  });

  return { articles, activeFeeds: Array.from(new Set(activeFeeds)) };
}

const excerptCache = new Map<string, { paragraphs: string[]; expiresAt: number }>();

function isSafePublicHttpUrl(rawUrl: string): boolean {
  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') return false;
    const host = parsed.hostname.toLowerCase();
    if (
      host === 'localhost' ||
      host.endsWith('.local') ||
      host === '::1' ||
      /^127\./.test(host) ||
      /^10\./.test(host) ||
      /^192\.168\./.test(host) ||
      /^169\.254\./.test(host) ||
      /^172\.(1[6-9]|2\d|3[01])\./.test(host)
    ) {
      return false;
    }
    return true;
  } catch {
    return false;
  }
}

export function extractArticleParagraphsFromHtml(html: string, expectedHeadline?: string): string[] {
  if (!html) return [];
  // Prefer publisher-identified article content over unrelated text elsewhere on the page.
  for (const match of html.matchAll(/<script\b[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)) {
    try {
      const data = JSON.parse(match[1]);
      const nodes = Array.isArray(data) ? data : [data, ...(Array.isArray(data?.['@graph']) ? data['@graph'] : [])];
      for (const node of nodes) {
        if (!node || !/Article|NewsPosting/i.test(String(node['@type'])) || typeof node.articleBody !== 'string') continue;
        if (expectedHeadline && node.headline) {
          const words = decodeHtmlEntities(node.headline).toLowerCase().match(/[\p{L}\p{N}]{3,}/gu) || [];
          const title = expectedHeadline.toLowerCase();
          if (words.length && words.filter(word => title.includes(word)).length < words.length / 2) continue;
        }
        const paragraphs = node.articleBody.split(/\n+|<\/p>/i).map(decodeHtmlEntities).filter(Boolean);
        if (paragraphs.join(' ').length > 100) return paragraphs;
      }
    } catch { /* Try the next structured record or the article element. */ }
  }
  const metaDesc =
    html.match(/<meta[^>]+(?:property=["']og:description["']|name=["']description["'])[^>]+content=["']([^"']+)["'][^>]*>/i)?.[1] ||
    html.match(/<meta[^>]+content=["']([^"']+)["'][^>]+(?:property=["']og:description["']|name=["']description["'])[^>]*>/i)?.[1] ||
    '';

  const stripped = html
    .slice(0, 1_500_000)
    .replace(/<(script|style|noscript|svg|header|footer|nav|aside)[^>]*>[\s\S]*?<\/\1>/gi, ' ');

  const article = stripped.match(/<article\b[^>]*>([\s\S]*?)<\/article>/i)?.[1];
  const rawParagraphs = [...(article || (expectedHeadline ? '' : stripped)).matchAll(/<p\b[^>]*>([\s\S]*?)<\/p>/gi)]
    .map((m) => decodeHtmlEntities(m[1]))
    .filter(
      (p) =>
        p.length >= 45 &&
        p.length <= 6000 &&
        !/\b(cookie|subscribe|sign in|log in|privacy policy|all rights reserved|follow us|newsletter|advertisement)\b/i.test(
          p
        )
    );

  const candidates = metaDesc ? [decodeHtmlEntities(metaDesc), ...rawParagraphs] : rawParagraphs;
  const unique: string[] = [];
  const seen = new Set<string>();

  for (const cand of candidates) {
    const norm = cand.toLowerCase().slice(0, 64);
    if (seen.has(norm) || cand.length < 30) continue;
    seen.add(norm);
    unique.push(cand);
    if (unique.length >= (article ? 80 : 3)) break;
  }
  return unique;
}

export async function fetchArticleLeadExcerpt(url: string, headline?: string): Promise<string[]> {
  if (!url || !isSafePublicHttpUrl(url)) return [];
  if (process.env.NODE_ENV === 'test') return [];

  const cached = excerptCache.get(url);
  if (cached && Date.now() < cached.expiresAt) {
    return cached.paragraphs;
  }

  try {
    const res = await fetch(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (compatible; FlashAI-Reader/1.0)',
        Accept: 'text/html,application/xhtml+xml',
      },
      signal: AbortSignal.timeout(2600),
    });
    if (!res.ok) return [];
    const contentType = res.headers.get('content-type') || '';
    if (!contentType.includes('text/html') && !contentType.includes('xhtml')) {
      return [];
    }
    const html = await res.text();
    const paragraphs = extractArticleParagraphsFromHtml(html, headline);
    if (excerptCache.size >= 500) excerptCache.delete(excerptCache.keys().next().value!);
    excerptCache.set(url, { paragraphs, expiresAt: Date.now() + 10 * 60 * 1000 });
    return paragraphs;
  } catch {
    return [];
  }
}
