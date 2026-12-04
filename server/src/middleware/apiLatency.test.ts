import express from 'express';
import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { createApiLatencyMonitor } from './apiLatency.js';

describe('API latency monitor', () => {
  function setup() {
    const app = express();
    const monitor = createApiLatencyMonitor();
    app.use('/api', monitor.observe);
    app.get('/api/metrics/latency', monitor.report);
    app.get('/api/ok', (_req, res) => res.sendStatus(200));
    app.get('/api/error', (_req, res) => res.sendStatus(503));
    return request(app);
  }

  it('reports null latency before requests and excludes metrics polling', async () => {
    const api = setup();
    const first = await api.get('/api/metrics/latency').expect(200);
    expect(first.body.sampleCount).toBe(0);
    expect(first.body.latencyMs.average).toBeNull();
    const second = await api.get('/api/metrics/latency').expect(200);
    expect(second.body.completedRequests).toBe(0);
  });

  it('records completed requests, latency and error rates', async () => {
    const api = setup();
    await api.get('/api/ok').expect(200);
    await api.get('/api/error').expect(503);
    const { body } = await api.get('/api/metrics/latency').expect(200);
    expect(body.completedRequests).toBe(2);
    expect(body.sampleCount).toBe(2);
    expect(body.latencyMs.average).toBeGreaterThanOrEqual(0);
    expect(body.latencyMs.p95).toBeGreaterThanOrEqual(body.latencyMs.p50);
    expect(body.serverErrors).toBe(1);
    expect(body.errorRatePercent).toBe(50);
  });

  it('keeps only the latest 200 samples', async () => {
    const api = setup();
    await api.get('/api/error').expect(503);
    for (let i = 0; i < 200; i++) await api.get('/api/ok').expect(200);
    const { body } = await api.get('/api/metrics/latency').expect(200);
    expect(body.completedRequests).toBe(201);
    expect(body.sampleCount).toBe(200);
    expect(body.serverErrors).toBe(0);
  });
});
