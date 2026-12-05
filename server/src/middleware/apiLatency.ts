import { providerLatencySnapshot } from '../services/providerLatency.js';
import { performance } from 'node:perf_hooks';
import type { RequestHandler } from 'express';

const SAMPLE_LIMIT = 200;
type Sample = { durationMs: number; status: number };

export function createApiLatencyMonitor() {
  const samples: Sample[] = [];
  let completedRequests = 0;

  const observe: RequestHandler = (req, res, next) => {
    // Polling the metrics endpoint must not distort the measurements.
    if (/^\/metrics\/latency\/?$/i.test(req.path)) {
      next();
      return;
    }
    const start = performance.now();
    res.once('finish', () => {
      completedRequests += 1;
      samples.push({ durationMs: performance.now() - start, status: res.statusCode });
      if (samples.length > SAMPLE_LIMIT) samples.shift();
    });
    next();
  };

  const report: RequestHandler = (_req, res) => {
    const count = samples.length;
    const sorted = samples.map(sample => sample.durationMs).sort((a, b) => a - b);
    const clientErrors = samples.filter(sample => sample.status >= 400 && sample.status < 500).length;
    const serverErrors = samples.filter(sample => sample.status >= 500).length;
    const round = (value: number) => Math.round(value * 100) / 100;
    const percentile = (fraction: number) =>
      count ? round(sorted[Math.ceil(fraction * count) - 1]) : null;

    res.setHeader('Cache-Control', 'no-store');
    res.json({
      providers: providerLatencySnapshot(),
      completedRequests,
      sampleCount: count,
      sampleLimit: SAMPLE_LIMIT,
      latencyMs: {
        average: count ? round(sorted.reduce((sum, value) => sum + value, 0) / count) : null,
        p50: percentile(0.5),
        p95: percentile(0.95),
        max: count ? round(sorted[count - 1]) : null,
      },
      clientErrors,
      serverErrors,
      errorRatePercent: count ? round((clientErrors + serverErrors) * 100 / count) : null,
    });
  };

  return { observe, report };
}
