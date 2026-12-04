import { performance } from 'node:perf_hooks';

type Provider = 'gemini' | 'wispr';
type Sample = { ms: number; failed: boolean };
const samples: Record<Provider, Sample[]> = { gemini: [], wispr: [] };

export async function measureProvider<T>(provider: Provider, work: () => Promise<T>): Promise<T> {
  const start = performance.now();
  let failed = true;
  try {
    const value = await work();
    failed = false;
    return value;
  } finally {
    const history = samples[provider];
    history.push({ ms: performance.now() - start, failed });
    if (history.length > 200) history.shift();
  }
}

export function providerLatencySnapshot() {
  return Object.fromEntries((Object.keys(samples) as Provider[]).map(provider => {
    const history = samples[provider];
    const sorted = history.map(s => s.ms).sort((a, b) => a - b);
    const count = sorted.length;
    return [provider, {
      count,
      averageMs: count ? Math.round(sorted.reduce((a, b) => a + b, 0) / count) : null,
      p95Ms: count ? Math.round(sorted[Math.ceil(count * 0.95) - 1]) : null,
      errors: history.filter(s => s.failed).length,
    }];
  }));
}
