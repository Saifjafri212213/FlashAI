type Kind = 'api' | 'agent-first-reply' | 'speech-start';
const samples: Record<Kind, number[]> = { api: [], 'agent-first-reply': [], 'speech-start': [] };

export function recordLatency(kind: Kind, startedAt: number) {
  const values = samples[kind];
  values.push(Math.max(0, performance.now() - startedAt));
  if (values.length > 200) values.shift();
}

export function browserLatencySnapshot() {
  return Object.fromEntries((Object.keys(samples) as Kind[]).map(kind => {
    const values = samples[kind];
    return [kind, { count: values.length, lastMs: values.length ? Math.round(values[values.length - 1]) : null,
      averageMs: values.length ? Math.round(values.reduce((a, b) => a + b, 0) / values.length) : null }];
  }));
}
