import { importHistoricalNews } from './historicalNews.js';
import { newsArchive, historicalYear } from './newsArchive.js';
import { searchPublisherArchive } from './newsService.js';
import { env } from '../config/env.js';
import { createHash } from 'node:crypto';
import { decodeHtmlEntities, fetchPublisherPosts } from './wireNewsService.js';

interface SearchHit {
  title: string;
  url: string;
  text: string;
  publisher: string;
  kind: 'reference' | 'web' | 'news';
  date?: string;
}

export interface SearchAnswer {
  answer: string;
  topic?: string;
  hits: SearchHit[];
  unavailable: boolean;
}

const stop = new Set('a about all an and are as at be can could did do does explain find for from give how i in is it its latest me news report reports article articles historical history old happened happen year years previous of on or please recent search tell that the their this to today was websearch were what when where which who why with would'.split(' '));
const tokens = (text: string) => [...new Set((text.toLowerCase().match(/[\p{L}\p{N}]+/gu) || [])
  .filter(word => word.length > 1 && !stop.has(word)))];
function subjectOf(query: string) {
  return query.replace(/^(?:please )?(?:who|what|where|when|why|how)\s+/i, '')
    .replace(/^(?:(?:is|was|were|does|did|do|are|has|the|a|an|invented|built|created|discovered|founded|wrote)\s+)+/i, '')
    .replace(/^(?:latest news|latest updates?|news|updates?)\s+(?:on|about|regarding)\s+/i, '')
    .replace(/\s+(?:happen|work|occur|happens|works|occurs|kya hai)[?.!]*$/i, '')
    .replace(/[?.!]+$/g, '').trim() || query;
}

const requests = new Map<string, { until: number; result: Promise<SearchAnswer> }>();

async function get(url: URL) {
  const res = await fetch(url, {
    signal: AbortSignal.timeout(3500),
    headers: { 'User-Agent': 'FlashAI/1.0 (local search reader)' },
  });
  if (!res.ok) throw new Error('Search provider unavailable');
  return res;
}

async function reference(query: string): Promise<SearchHit[]> {
  const url = new URL('https://en.wikipedia.org/w/api.php');
  url.search = new URLSearchParams({ action: 'query', format: 'json', formatversion: '2',
    generator: 'search', gsrsearch: query, gsrlimit: '4', prop: 'extracts|info', inprop: 'url',
    exintro: '1', explaintext: '1', exchars: '3000', exlimit: '4' }).toString();
  const json = await (await get(url)).json();
  if (json.error) throw new Error('Reference search unavailable');
  const pages: Array<{ title: string; extract?: string; fullurl: string; index: number }> = json.query?.pages || [];
  return pages.sort((a, b) => a.index - b.index)
    .filter(page => page.extract && !page.title.includes('(disambiguation)') && page.fullurl?.startsWith('https://en.wikipedia.org/'))
    .map(page => ({ title: page.title, text: page.extract!, url: page.fullurl, publisher: 'Wikipedia', kind: 'reference' }));
}

async function webResults(query: string, news: boolean): Promise<SearchHit[]> {
  const url = new URL(news ? 'https://www.bing.com/news/search' : 'https://www.bing.com/search');
  url.search = new URLSearchParams({ q: query, format: 'rss' }).toString();
  const xml = await (await get(url)).text();
  if (!/<rss\b/i.test(xml)) throw new Error('Search feed unavailable');
  const hits: SearchHit[] = [];
  for (const [, item] of xml.matchAll(/<item\b[^>]*>([\s\S]*?)<\/item>/gi)) {
    const field = (name: string) => decodeHtmlEntities(item.match(new RegExp('<' + name + '>([\\s\\S]*?)</' + name + '>', 'i'))?.[1] || '');
    let target: URL;
    try {
      target = new URL(field('link'));
      if (target.hostname === 'www.bing.com' && target.pathname === '/news/apiclick.aspx') {
        target = new URL(target.searchParams.get('url') || '');
      }
    } catch { continue; }
    if (!['http:', 'https:'].includes(target.protocol) || target.username || target.password) continue;
    const date = Date.parse(field('pubDate'));
    if (news && (!Number.isFinite(date) || Date.now() - date > 7 * 86400000 || date > Date.now() + 86400000)) continue;
    const text = field('description');
    if (text) hits.push({ title: field('title'), text, url: target.href,
      publisher: field('News:Source') || target.hostname.replace(/^www\./, ''), kind: news ? 'news' : 'web',
      date: news ? new Date(date).toISOString().slice(0, 10) : undefined });
  }
  return hits;
}

type BraveResult = { title?: string; url?: string; description?: string; page_age?: string; source?: string };

async function braveResults(query: string, news: boolean): Promise<SearchHit[]> {
  const url = new URL(news ? 'https://api.search.brave.com/res/v1/news/search' : 'https://api.search.brave.com/res/v1/web/search');
  url.search = new URLSearchParams({
    q: query.split(/\s+/).slice(0, news ? 50 : 75).join(' ').slice(0, news ? 400 : 600),
    count: '10',
    ...(news ? { freshness: 'pw' } : { country: 'ALL' }),
  }).toString();
  const res = await fetch(url, {
    headers: { Accept: 'application/json', 'X-Subscription-Token': env.braveSearchApiKey },
    signal: AbortSignal.timeout(4500),
  });
  if (!res.ok) throw new Error('Brave search unavailable');
  const data = await res.json() as { results?: BraveResult[]; web?: { results?: BraveResult[] } };
  const records = news ? data.results : data.web?.results;
  if (!Array.isArray(records)) return [];
  return records.flatMap((item): SearchHit[] => {
    if (!item.title || !item.description || !item.url) return [];
    let target: URL;
    try { target = new URL(item.url); } catch { return []; }
    if (target.protocol !== 'https:' || target.username || target.password) return [];
    const date = Date.parse(item.page_age || '');
    if (news && (!Number.isFinite(date) || date > Date.now() + 86400000 || Date.now() - date > 7 * 86400000)) return [];
    const clean = (value: string) => decodeHtmlEntities(value.replace(/<[^>]*>/g, '')).trim();
    return [{ title: clean(item.title), text: clean(item.description), url: target.href,
      publisher: target.hostname.replace(/^www\./, ''), kind: news ? 'news' : 'web',
      date: Number.isFinite(date) ? new Date(date).toISOString().slice(0, 10) : undefined }];
  });
}

export function isFreshSearch(query: string) {
  return /\b(today|latest|recent|yesterday|right now|breaking|current|this week|news|live|aaj|abhi|taaza|khabar)\b|आज|अभी|ताज़ा|ताजा|खबर|ख़बर|समाचार/i.test(query);
}

async function lookup(query: string): Promise<SearchAnswer> {
  const year = historicalYear(query);
  const fresh = !year && isFreshSearch(query);
  const subject = subjectOf(query);
  async function publisherResults(): Promise<SearchHit[]> {
    const posts = await fetchPublisherPosts(subject);
    return posts.filter(p => Number.isFinite(Date.parse(p.publishedAt)) && Date.parse(p.publishedAt) <= Date.now() + 86400000 && Date.now() - Date.parse(p.publishedAt) <= 7 * 86400000)
      .map(p => ({ title: p.title, url: p.url, text: p.description, kind: 'news',
        publisher: p.source.name, date: p.publishedAt.slice(0, 10) }));
  }
  async function archivedResults(): Promise<SearchHit[]> {
    if (env.nodeEnv === 'test' || env.newsProvider === 'demo') return [];
    const from = year ? year + '-01-01' : fresh ? new Date(Date.now() - 7 * 86400000).toISOString().slice(0, 10) : undefined;
    const to = year ? year + '-12-31' : new Date().toISOString().slice(0, 10);
    const saved = await newsArchive.search({ q: subject, from, to, limit: 20 });
    return saved.map(story => ({ title: story.headline, text: story.summary, url: story.url,
      publisher: story.publisher, kind: 'news', date: story.publishedAt.slice(0, 10) }));
  }
  async function historicalPublisherResults(): Promise<SearchHit[]> {
    if (env.nodeEnv === 'test' || env.newsProvider === 'demo') return [];
    const stories = await searchPublisherArchive(subject);
    return stories.filter(story => !year || story.publishedAt.startsWith(year + '-'))
      .map(story => ({ title: story.headline, text: story.summary, url: story.url,
        publisher: story.publisher, kind: 'news', date: story.publishedAt.slice(0, 10) }));
  }
  async function providerHistoricalResults(): Promise<SearchHit[]> {
    if (!year || env.nodeEnv === 'test' || env.newsProvider === 'demo') return [];
    const from = year + '-01-01';
    const to = [year + '-12-31', new Date().toISOString().slice(0,10)].sort()[0];
    if (from > to) return [];
    const q = subject.replace(/\\b(?:18|19|20)\\d{2}\\b/g, ' ').replace(/\\b(?:in|on|of|from|during|news|history|happened|what|the|year)\\b/gi,' ').replace(/\\s+/g,' ').trim().slice(0,100);
    if (q.length < 3) return [];
    const imported = await importHistoricalNews({q,from,to});
    return imported.stories.map(story => ({title:story.headline,text:story.summary,url:story.url,publisher:story.publisher,kind:'news',date:story.publishedAt.slice(0,10)}));
  }
  const sources = fresh ? [webResults(subject, true), publisherResults(), archivedResults()] :
    [reference(subject), webResults(query, false), archivedResults(), historicalPublisherResults(), providerHistoricalResults()];
  if (env.braveSearchApiKey) sources.unshift(braveResults(fresh ? subject : query, fresh));
  const responses = await Promise.allSettled(sources);
  const words = tokens(subject).filter(word => !year || word !== year);
  // Historical background may be published later, but its excerpt must mention the requested year.
  const matchesHistoricalYear = (hit: SearchHit) => !year || (hit.kind === 'news'
    ? hit.date?.startsWith(year + '-') === true
    : new RegExp('\\b' + year + '\\b').test(hit.title + ' ' + hit.text));
  const normalized = (s: string) => s.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
  const ranked = responses.flatMap(r => r.status === 'fulfilled' ? r.value : []).filter(matchesHistoricalYear).map((hit, order) => {
    const title = new Set(tokens(hit.title));
    const article = new Set(tokens(hit.text));
    const coverage = words.filter(w => article.has(w) || title.has(w)).length;
    const exact = normalized(hit.title) === normalized(subject);
    const score = (exact ? 10 : 0) + (normalized(hit.title).includes(normalized(query)) ? 5 : 0) + coverage * 2 + words.filter(w => title.has(w)).length + (hit.kind === 'reference' ? 1 : 0);
    return { hit, order, coverage, score };
  }).filter(r => ((fresh || !!year) && !words.length && r.hit.kind === 'news') || r.coverage >= Math.max(1, Math.ceil(words.length * 0.55)))
    .sort((a, b) => b.score - a.score || a.order - b.order);
  const hits: SearchHit[] = [];
  const excerpts: string[] = [];
  for (const { hit } of ranked) {
    if (hit.kind === 'reference' && hits.length && normalized(ranked[0].hit.title) === normalized(subject)) continue;
    if (hits.some(h => h.url === hit.url || h.title === hit.title || h.publisher === hit.publisher)) continue;
    const sentences = hit.text.split(/(?<!\b[A-Za-z])(?<=[.!?])(?<!\br\.)(?<!\bDr\.)(?<!\bU\.S\.)\s+|\n+/u).map(s => s.trim()).filter(Boolean);
    const passages = sentences.length ? sentences : [hit.text];
    const score = (s: string) => {
      const lower = s.toLowerCase();
      const overlap = words.filter(w => lower.includes(w)).length;
      const date = /\bwhen\b/i.test(query) && /\b\d{4}\b/.test(s);
      const attribution = /\bwho\b/i.test(query) && /\b(invented|built by|commissioned|proposed|created|developed|founded|led|discovered|written|born|president|minister)\b/i.test(s);
      return overlap + (date || attribution ? 3 : 0);
    };
    const datedPassages = year && hit.kind !== 'news' ? passages.filter(p => new RegExp('\\b' + year + '\\b').test(p)) : passages;
    if (year && hit.kind !== 'news' && !datedPassages.length && !hit.title.includes(year)) continue;
    const candidates = datedPassages.length ? datedPassages : passages;
    const best = candidates.reduce((a, b) => score(b) > score(a) ? b : a);
    const definition = /^(what (?:is|are)|how (?:do|does)|explain|define)\b/i.test(query) && hit.kind === 'reference';
    const excerpt = (definition && !year ? passages.slice(0, 2).join(' ') : best).trim();
    if (!excerpt || excerpts.includes(excerpt) || (hits.length && hit.kind === 'web' &&
      !words.every(word => tokens(excerpt + ' ' + hit.title).includes(word)))) continue;
    hits.push(hit);
    excerpts.push(excerpt);
    if (hits.length === 3) break;
  }
  const answer = hits.map((hit, i) => excerpts[i] + ' [' + (i + 1) + ']' + (hit.date ? ' (' + hit.date + ')' : '')).join('\n\n');
  return { hits, answer, topic: hits[0]?.title, unavailable: responses.some(r => r.status === 'rejected') && responses.every(r => r.status === 'rejected' || r.value.length === 0) };
}

export function searchPublicWeb(query: string): Promise<SearchAnswer> {
  const key = query.trim().slice(0, 450);
  const cached = requests.get(key);
  if (cached && cached.until > Date.now()) return cached.result;
  const result = lookup(key);
  requests.set(key, { until: Date.now() + 60_000, result });
  if (requests.size > 150) requests.delete(requests.keys().next().value!);
  return result;
}

export function citationFor(hit: SearchHit) {
  return { storyId: 'web-' + createHash('sha256').update(hit.url).digest('hex').slice(0, 16),
    headline: hit.title, publisher: hit.publisher, url: hit.url };
}
