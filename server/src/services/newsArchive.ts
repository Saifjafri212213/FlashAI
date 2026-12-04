import fs from 'node:fs/promises';
import path from 'node:path';
import { createHash, randomUUID } from 'node:crypto';
import type { NewsStory } from '../../../shared/types.js';
import { env } from '../config/env.js';

type Filters = { q?: string; from?: string; to?: string; category?: string; limit?: number };
const stop = new Set('a an the of in on for and or to is was were what who when why how tell me about news story stories article articles report reports happened happen history historical old latest previous current recent from year years ke ki ka kya hua purani khabar batao mein mai me aur ke baare bare bataiye'.split(' '));
const tokens = (text: string) => [...new Set((text.toLowerCase().match(/[\p{L}\p{N}]+/gu) || []).filter(t => t.length > 1 && !stop.has(t) && !/^(?:18|19|20)\d{2}$/.test(t)))];
const fileName = (id: string) => createHash('sha256').update(id).digest('hex') + '.json';

export function createNewsArchive(directory: string) {
  const records = new Map<string, NewsStory>();
  let initialized: Promise<void> | undefined;
  let writes: Promise<void> = Promise.resolve();

  function load() {
    if (!initialized) initialized = (async () => {
      await fs.mkdir(directory, { recursive: true });
      for (const name of await fs.readdir(directory)) {
        if (!/^[a-f0-9]{64}\.json$/.test(name)) continue;
        try {
          const story = JSON.parse(await fs.readFile(path.join(directory, name), 'utf8')) as NewsStory;
          if (story.id && !story.isDemoData && fileName(story.id) === name) records.set(story.id, story);
        } catch (error) { console.warn('[News archive] Unable to read archived record:', name, error); }
      }
    })().catch(error => { initialized = undefined; throw error; });
    return initialized;
  }

  async function save(stories: NewsStory[]) {
    const task = writes.then(async () => {
      await load();
      for (const story of stories) {
        if (story.isDemoData || !story.id || !story.url || !Number.isFinite(Date.parse(story.publishedAt)) || Date.parse(story.publishedAt) > Date.now() + 86400000) continue;
        const existing = records.get(story.id);
        if (existing && JSON.stringify(existing) === JSON.stringify(story)) continue;
        const target = path.join(directory, fileName(story.id));
        const temporary = target + '.' + randomUUID() + '.tmp';
        try {
          await fs.writeFile(temporary, JSON.stringify(story), { mode: 0o600 });
          await fs.rename(temporary, target);
          records.set(story.id, story);
        } finally { await fs.rm(temporary, { force: true }).catch(() => {}); }
      }
    });
    writes = task.catch(() => {});
    return task;
  }

  async function search(filters: Filters = {}) {
    await load();
    const words = tokens(filters.q || '');
    const limit = Math.max(1, Math.min(100, filters.limit || 30));
    return [...records.values()].flatMap(story => {
      const day = new Date(story.publishedAt).toISOString().slice(0, 10);
      if ((filters.from && day < filters.from) || (filters.to && day > filters.to)) return [];
      if (filters.category && story.category.toLowerCase() !== filters.category.toLowerCase()) return [];
      const title = new Set(tokens(story.headline));
      const corpus = new Set(tokens([story.headline, story.summary, story.deepOverview, story.publisher, ...story.tags].join(' ')));
      const matches = words.filter(word => corpus.has(word)).length;
      if (words.length && matches < Math.max(1, Math.ceil(words.length * 0.6))) return [];
      return [{ story, score: matches + words.filter(word => title.has(word)).length * 2 }];
    }).sort((a, b) => b.score - a.score || b.story.publishedAt.localeCompare(a.story.publishedAt))
      .slice(0, limit).map(item => item.story);
  }
  async function get(id: string) { await load(); return records.get(id); }
  async function count() { await load(); return records.size; }
  return { save, search, get, count };
}

const defaultDirectory = path.resolve(process.cwd(), path.basename(process.cwd()) === 'server' ? '.data/news-archive' : 'server/.data/news-archive');
export const newsArchive = createNewsArchive(env.newsArchiveDir || defaultDirectory);

export function historicalYear(query: string): string | undefined {
  const years = [...query.matchAll(/\b(?:18\d{2}|19\d{2}|20\d{2})\b/g)].map(match => match[0]);
  // A comparison or range cannot be represented as a single historical year.
  return new Set(years).size === 1 ? years[0] : undefined;
}
