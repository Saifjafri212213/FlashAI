import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { WakeWordListener } from '../features/voice/speechEngine';

class FakeRecognition {
  static latest: FakeRecognition;
  onresult: ((event: { results: Array<{ 0: { transcript: string }; isFinal: boolean }> }) => void) | null = null;
  onend: (() => void) | null = null;
  onerror = null;
  lang = '';
  continuous = false;
  interimResults = false;
  constructor() { FakeRecognition.latest = this; }
  start() {}
  stop() { this.onend?.(); }
  result(text: string, isFinal = false, leadingFinal = '') {
    const results = [{ 0: { transcript: text }, isFinal }];
    if (leadingFinal) results.unshift({ 0: { transcript: leadingFinal }, isFinal: true });
    this.onresult?.({ results });
  }
}

describe('wake word listening', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.stubGlobal('window', { SpeechRecognition: FakeRecognition, setTimeout, clearTimeout });
  });
  afterEach(() => { vi.useRealTimers(); vi.unstubAllGlobals(); });

  it('responds to a wake phrase that remains an interim result', () => {
    const listener = new WakeWordListener();
    const wake = vi.fn();
    listener.onWake = wake;
    listener.start('en');
    FakeRecognition.latest.result('Hey FlashAI');
    vi.advanceTimersByTime(1200);
    expect(wake).toHaveBeenCalledOnce();
    expect(wake).toHaveBeenCalledWith('');
  });

  it('keeps the question when an interim phrase is updated before the pause', () => {
    const listener = new WakeWordListener();
    const wake = vi.fn();
    listener.onWake = wake;
    listener.start('en');
    FakeRecognition.latest.result('Hey FlashAI');
    vi.advanceTimersByTime(500);
    FakeRecognition.latest.result('Hey FlashAI tell me the news');
    vi.advanceTimersByTime(1200);
    expect(wake).toHaveBeenCalledWith('tell me the news');
  });

  it('wakes when recognition ends before the short wake phrase is final', () => {
    const listener = new WakeWordListener();
    const wake = vi.fn();
    listener.onWake = wake;
    listener.start('en');
    FakeRecognition.latest.result('Hey Flash');
    FakeRecognition.latest.onend?.();
    vi.advanceTimersByTime(1200);
    expect(wake).toHaveBeenCalledExactlyOnceWith('');
  });

  it('recognizes the wake phrase when the recognizer splits it into two results', () => {
    const listener = new WakeWordListener();
    const wake = vi.fn();
    listener.onWake = wake;
    listener.start('en');
    FakeRecognition.latest.result('Hey.', true);
    FakeRecognition.latest.result('Flash, latest news', true, 'Hey.');
    expect(wake).toHaveBeenCalledExactlyOnceWith('latest news');
  });

  it('does not wake after listening is stopped', () => {
    const listener = new WakeWordListener();
    const wake = vi.fn();
    listener.onWake = wake;
    listener.start('en');
    FakeRecognition.latest.result('Hey FlashAI');
    listener.stop();
    vi.advanceTimersByTime(1200);
    expect(wake).not.toHaveBeenCalled();
  });
});
