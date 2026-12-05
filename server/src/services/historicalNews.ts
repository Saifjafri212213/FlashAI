import { env } from '../config/env.js';
import { clusterExternalArticles } from './newsService.js';
import { newsArchive } from './newsArchive.js';
import type { WireArticle } from './wireNewsService.js';

export type HistoricalRequest = { q: string; from: string; to: string };
type Provider = 'gnews' | 'newsapi' | 'newsdata' | 'worldnews';
type Row = Record<string, unknown>;
const day = 86400000;
const validDate = (s: string) => /^\d{4}-\d{2}-\d{2}$/.test(s) && Number.isFinite(Date.parse(s)) && new Date(s).toISOString().slice(0, 10) === s;
export function validateHistoricalRequest({q, from, to}: HistoricalRequest) {
  if (q.trim().length < 3 || q.length > 100 || !validDate(from) || !validDate(to) || from > to || Date.parse(to) > Date.now() || Date.parse(to) - Date.parse(from) > 366 * day) {
    throw new Error('Provide a 3-100 character topic and valid past dates spanning at most 366 days.');
  }
}
const string = (value: unknown) => typeof value === 'string' ? value : '';
function normalize(row: Row, provider: Provider, request: HistoricalRequest): WireArticle | undefined {
  const title = string(row.title).trim();
  const url = string(row.url || row.link);
  let link: URL;
  try { link = new URL(url); } catch { return; }
  if (!['http:', 'https:'].includes(link.protocol) || link.username || link.password || !title || title === '[Removed]') return;
  const raw = string(row.publishedAt || row.pubDate || row.publish_date);
  const date = Date.parse(/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/.test(raw) ? raw.replace(' ', 'T') + 'Z' : raw);
  if (!Number.isFinite(date)) return;
  const publishedAt = new Date(date).toISOString();
  if (publishedAt.slice(0, 10) < request.from || publishedAt.slice(0, 10) > request.to || date > Date.now()) return;
  const source = row.source && typeof row.source === 'object' ? row.source as Row : {};
  return { title, url: link.href, description: string(row.description || row.summary) || title,
    image: string(row.image || row.urlToImage || row.image_url) || undefined,
    publishedAt, source: { name: string(source.name || row.source_name) || link.hostname, url: link.origin } };
}
export function historicalProviderRequests(request: HistoricalRequest) {
  const q = request.q.trim(), from = request.from, to = request.to;
  const configs: Array<{ provider: Provider; key: string; url: URL; rows: string }> = [];
  function add(provider: Provider, key: string, base: string, params: Record<string,string>, rows: string) {
    if (!key) return;
    const url = new URL(base);
    url.search = new URLSearchParams(params).toString();
    configs.push({provider, key, url, rows});
  }
  add('gnews', env.gnewsApiKey, 'https://gnews.io/api/v4/search', {q, lang:'en', from:from+'T00:00:00Z', to:to+'T23:59:59Z', max:'10', apikey:env.gnewsApiKey}, 'articles');
  add('newsapi', env.newsApiKey, 'https://newsapi.org/v2/everything', {q, language:'en', from, to, pageSize:'20', sortBy:'relevancy'}, 'articles');
  add('newsdata', env.newsDataApiKey, 'https://newsdata.io/api/2/news', {q, language:'en', from_date:from, to_date:to, size:'10', apikey:env.newsDataApiKey}, 'results');
  add('worldnews', env.worldNewsApiKey, 'https://api.worldnewsapi.com/search-news', {text:q, language:'en', 'earliest-publish-date':from+' 00:00:00', 'latest-publish-date':to+' 23:59:59', number:'10'}, 'news');
  return configs;
}

export async function importHistoricalNews(request: HistoricalRequest) {
  validateHistoricalRequest(request);
  const configs = historicalProviderRequests(request);
  const results = await Promise.all(configs.map(async ({provider,key,url,rows}) => {
    try {
      const headers: Record<string,string> = {};
      if (provider === 'newsapi') headers['X-Api-Key'] = key;
      if (provider === 'worldnews') headers['x-api-key'] = key;
      const response = await fetch(url, {headers, signal: AbortSignal.timeout(6500)});
      if (!response.ok) return {provider, status:'unavailable', httpStatus:response.status, stories:[]};
      const body = await response.json() as Row;
      if (body.status === 'error' || !Array.isArray(body[rows])) return {provider,status:'unavailable',stories:[]};
      const articles = (body[rows] as Row[]).filter(row => row && typeof row === 'object').map(row => normalize(row,provider,request)).filter((a): a is WireArticle => !!a);
      // Keep each distinct source article accessible by URL rather than clustering away reports.
      const stories = articles.flatMap(article => clusterExternalArticles([article], 'global'));
      return {provider,status:'ok',stories};
    } catch { return {provider,status:'unavailable',stories:[]}; }
  }));
  const unique = [...new Map(results.flatMap(r => r.stories).map(s => [s.id,s])).values()];
  await newsArchive.save(unique);
  return {stories:unique, providers:results.map(({provider,status,stories}) => ({provider,status,count:stories.length}))};
}
