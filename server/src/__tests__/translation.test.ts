import { describe, expect, it } from 'vitest';
import { FICTIONAL_NEWSROOM_STORIES } from '../data/newsroomDataset.js';
import { clusterExternalArticles } from '../services/newsService.js';
import { translateStoryContent } from '../services/geminiService.js';

describe('story translation', () => {
  it.each(FICTIONAL_NEWSROOM_STORIES)('provides Hindi reading text for $id without a provider', async story => {
    const { translation, failed } = await translateStoryContent({ story, targetLanguage: 'hi' });
    expect(failed).toBe(false);
    expect(translation).toBeTruthy();
    for (const field of [translation!.headline, translation!.summary, translation!.deepOverview,
      ...translation!.keyTakeaways, ...translation!.unknowns]) {
      expect(field).toMatch(/\p{Script=Devanagari}/u);
    }
  });

  it('reports unavailable translations instead of returning English as Hindi', async () => {
    const story = { ...FICTIONAL_NEWSROOM_STORIES[0], translations: {} };
    const result = await translateStoryContent({ story, targetLanguage: 'hi' });
    expect(result.failed).toBe(true);
    expect(result.translation).toBeNull();
  });
});

describe('live story identifiers', () => {
  it('keeps the same ID across feed reorderings and distinguishes same-domain URLs', () => {
    const articles = [
      { title: 'Government passes coastal fisheries regulation', description: 'Policy on fisheries', url: 'https://example.com/one', source: { name: 'Example' }, publishedAt: '2026-11-30T00:00:00Z' },
      { title: 'Space mission completes lunar engine test', description: 'A lunar spacecraft', url: 'https://example.com/two', source: { name: 'Example' }, publishedAt: '2026-11-30T00:00:00Z' },
    ];
    const first = clusterExternalArticles(articles);
    const reversed = clusterExternalArticles([...articles].reverse());
    expect(first[0].id).not.toBe(first[1].id);
    expect(first[0].id).toBe(reversed[1].id);
    expect(first[1].id).toBe(reversed[0].id);
  });
});
