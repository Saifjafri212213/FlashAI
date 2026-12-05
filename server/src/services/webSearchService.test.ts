import { describe, expect, it } from 'vitest';
import { isFreshSearch } from './webSearchService.js';

describe('search freshness routing', () => {
  it.each(['latest technology news', 'current weather', 'aaj ki khabar', 'आज की खबर'])('detects recent queries: %s', query => {
    expect(isFreshSearch(query)).toBe(true);
  });
  it.each(['what is Kubernetes', 'who invented the telephone'])('keeps reference questions separate: %s', query => {
    expect(isFreshSearch(query)).toBe(false);
  });
});
