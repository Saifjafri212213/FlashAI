import { describe, expect, it } from 'vitest';
import { measureProvider, providerLatencySnapshot } from './providerLatency.js';

describe('provider latency', () => {
  it('preserves results and errors and bounds samples independently', async () => {
    const initial = providerLatencySnapshot();
    expect(initial.gemini.count).toBe(0);
    expect(initial.gemini.averageMs).toBeNull();
    expect(await measureProvider('gemini', async () => 42)).toBe(42);
    await expect(measureProvider('gemini', async () => { throw new Error('offline'); })).rejects.toThrow('offline');
    const measured = providerLatencySnapshot();
    expect(measured.gemini.count).toBe(2);
    expect(measured.gemini.errors).toBe(1);
    expect(measured.wispr.count).toBe(0);
    for (let i = 0; i < 200; i++) await measureProvider('gemini', async () => i);
    expect(providerLatencySnapshot().gemini.count).toBe(200);
    expect(providerLatencySnapshot().gemini.errors).toBe(0);
  });
});
