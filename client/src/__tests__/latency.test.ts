import { describe, expect, it } from 'vitest';
import { browserLatencySnapshot, recordLatency } from '../shared/latency';

describe('browser latency', () => {
  it('tracks independent bounded samples without recording payloads', () => {
    expect(browserLatencySnapshot().api.lastMs).toBeNull();
    recordLatency('api', performance.now() - 10);
    recordLatency('speech-start', performance.now() - 20);
    expect(browserLatencySnapshot().api.count).toBe(1);
    expect(browserLatencySnapshot()['speech-start'].lastMs).toBeGreaterThanOrEqual(0);
    expect(browserLatencySnapshot()['agent-first-reply'].count).toBe(0);
    for (let i = 0; i < 210; i++) recordLatency('api', performance.now());
    expect(browserLatencySnapshot().api.count).toBe(200);
  });
});
