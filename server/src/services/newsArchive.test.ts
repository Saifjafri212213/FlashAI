import fs from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import { describe, expect, it } from 'vitest';
import { FICTIONAL_NEWSROOM_STORIES } from '../data/newsroomDataset.js';
import { createNewsArchive, historicalYear } from './newsArchive.js';

describe('persistent news archive', () => {
  it('distinguishes a single year from a comparison', () => {
    expect(historicalYear('What happened in 1947?')).toBe('1947');
    expect(historicalYear('Compare 2020 and 2024')).toBeUndefined();
    expect(historicalYear('Latest news')).toBeUndefined();
  });
  it('retains live articles across restarts and filters by date', async () => {
    const dir = await fs.mkdtemp(path.join(os.tmpdir(), 'flashai-archive-'));
    try {
      const fixture = FICTIONAL_NEWSROOM_STORIES[0];
      const old = { ...fixture, id: 'live-old', isDemoData: false, headline: 'Space mission launch', url: 'https://example.com/old', publishedAt: '2023-01-02T00:00:00Z' };
      const recent = { ...old, id: 'live-new', url: 'https://example.com/new', publishedAt: '2026-01-02T00:00:00Z' };
      const first = createNewsArchive(dir);
      await first.save([fixture, old, recent, old]);
      const reopened = createNewsArchive(dir);
      expect(await reopened.count()).toBe(2);
      expect((await reopened.search({ q: 'old news space mission 2023', from: '2023-01-01', to: '2023-12-31' })).map(s => s.id)).toEqual([old.id]);
      expect((await reopened.get(old.id))?.url).toBe(old.url);
      expect((await reopened.search({ q: 'space mission', from: '2023-01-01', to: '2023-12-31' })).map(s => s.id)).toEqual([old.id]);
    } finally { await fs.rm(dir, { recursive: true, force: true }); }
  });
});
