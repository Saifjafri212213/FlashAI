import { describe, expect, it } from 'vitest';
import { validateHistoricalRequest } from './historicalNews.js';

describe('historical backfill request validation', () => {
  it('accepts a bounded historical query', () => {
    expect(() => validateHistoricalRequest({q:'India economy',from:'2020-01-01',to:'2020-12-31'})).not.toThrow();
  });
  it('rejects invalid calendar dates, reversed ranges and excessive ranges', () => {
    for (const [from,to] of [['2020-02-30','2020-03-01'],['2020-12-31','2020-01-01'],['2020-01-01','2022-01-01']]) {
      expect(() => validateHistoricalRequest({q:'India economy',from,to})).toThrow();
    }
  });
});
