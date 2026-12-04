import { useEffect, useState } from 'react';
import { fetchApiLatency, type ApiLatencyMetrics } from '../../shared/api';
import { browserLatencySnapshot } from '../../shared/latency';

const ms = (value: number | null | undefined) => value == null ? '—' : `${value} ms`;

export function ApiPerformance() {
  const [metrics, setMetrics] = useState<ApiLatencyMetrics | null>(null);
  const [browser, setBrowser] = useState(browserLatencySnapshot);
  const [error, setError] = useState(false);
  const [history, setHistory] = useState<number[]>([]);

  useEffect(() => {
    const controller = new AbortController();
    let timer: ReturnType<typeof setTimeout>;
    async function refresh() {
      try {
        const next = await fetchApiLatency(AbortSignal.any([controller.signal, AbortSignal.timeout(5000)]));
        if (!controller.signal.aborted) {
          setMetrics(next);
          setError(false);
          const average = next.latencyMs.average;
          if (average !== null) setHistory(previous => [...previous, average].slice(-24));
        }
      } catch {
        if (!controller.signal.aborted) setError(true);
      } finally {
        if (!controller.signal.aborted) {
          setBrowser(browserLatencySnapshot());
          timer = setTimeout(refresh, 5000);
        }
      }
    }
    void refresh();
    return () => { controller.abort(); clearTimeout(timer); };
  }, []);

  const cards = [
    ['Server average', ms(metrics?.latencyMs.average)],
    ['Server P95', ms(metrics?.latencyMs.p95)],
    ['Server max', ms(metrics?.latencyMs.max)],
    ['Completed requests', metrics?.completedRequests ?? '—'],
    ['Error rate', metrics?.errorRatePercent == null ? '—' : `${metrics.errorRatePercent}%`],
    ['Browser API average', ms(browser.api?.averageMs)],
    ['Agent first reply', ms(browser['agent-first-reply']?.lastMs)],
    ['Speech segment startup', ms(browser['speech-start']?.lastMs)],
    ['Gemini average', ms(metrics?.providers?.gemini?.averageMs)],
    ['Wispr transcription average', ms(metrics?.providers?.wispr?.averageMs)],
  ];
  const peak = Math.max(1, ...history);
  const points = history.map((value, index) => `${8 + index * 304 / Math.max(1, history.length - 1)},${88 - value / peak * 76}`).join(' ');
  return (
    <section aria-label="API performance" className="space-y-3 rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
      <h2 className="text-lg font-bold">API performance</h2>
      <p role="status" className="text-xs text-[var(--text-secondary)]">
        {error ? 'Metrics unavailable; displayed server values may be stale.' : metrics ? `Live · ${metrics.sampleCount} recent server requests` : 'Loading metrics…'}
      </p>
      <dl className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {cards.map(([label, value]) => (
          <div key={label} className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-3">
            <dt className="text-xs text-[var(--text-secondary)]">{label}</dt>
            <dd className="mt-1 text-lg font-semibold tabular-nums">{value}</dd>
          </div>
        ))}
      </dl>
      {history.length > 1 && (
        <figure className="rounded-xl border border-[var(--border-subtle)] p-3">
          <figcaption className="text-xs font-semibold">Server average latency trend · last {history.length} polls · peak {Math.round(peak)} ms</figcaption>
          <svg viewBox="0 0 320 96" className="h-28 w-full text-[var(--accent)]" role="img" aria-label="Recent server average response time trend">
            <path d="M8 88 H312" stroke="currentColor" opacity="0.25" />
            <polyline points={points} stroke="currentColor" strokeWidth="2" fill="none" strokeLinejoin="round" />
          </svg>
        </figure>
      )}
      <p className="text-xs text-[var(--text-secondary)]">Server and provider data reset on restart; browser data resets on reload. — means no measurements yet. Browser timing includes network and parsing; speech timing is per segment, not full microphone-to-answer latency.</p>
    </section>
  );
}
