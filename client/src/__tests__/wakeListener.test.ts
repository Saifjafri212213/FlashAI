import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { WakeWordListener, buildWakeReply, extractWakeWordCommand } from '../features/voice/speechEngine';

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

  it('tracks the spoken wake transcript and adapts replies to English, Hindi, Hinglish, and dialogue style', () => {
    const listener = new WakeWordListener();
    const wake = vi.fn();
    listener.onWake = wake;
    listener.start('en');
    FakeRecognition.latest.result('नमस्ते फ्लैश', true);
    expect(wake).toHaveBeenCalledWith('');
    expect(listener.getLastWakeTranscript()).toBe('नमस्ते फ्लैश');

    expect(extractWakeWordCommand('हे फ्लैश')).toEqual({ woke: true, trailingQuery: '' });
    expect(extractWakeWordCommand('सुनो फ्लैश आज की खबर')).toEqual({ woke: true, trailingQuery: 'आज की खबर' });

    expect(buildWakeReply('Hey Flash', 'en')).toEqual({ text: 'What do you want to know?', locale: 'en' });
    expect(buildWakeReply('Hello FlashAI', 'en')).toEqual({ text: 'Hello! What do you want to know?', locale: 'en' });
    expect(buildWakeReply('Hey Flash', 'hi')).toEqual({ text: 'आप क्या जानना चाहते हैं?', locale: 'hi' });
    expect(buildWakeReply('हे फ्लैश', 'en')).toEqual({ text: 'आप क्या जानना चाहते हैं?', locale: 'hi' });
    expect(buildWakeReply('नमस्ते फ्लैश', 'en')).toEqual({ text: 'नमस्ते! आप क्या जानना चाहते हैं?', locale: 'hi' });
    expect(buildWakeReply('सुनो फ्लैश', 'en')).toEqual({ text: 'हाँ बताओ, क्या जानना चाहते हो?', locale: 'hi' });
    expect(buildWakeReply('Suno Flash', 'en')).toEqual({ text: 'Haan batao, kya jaanna chahte ho?', locale: 'hi-Latn' });
    expect(buildWakeReply('Hey FlashAI', 'hi-Latn')).toEqual({ text: 'Aap kya jaanna chahte hain?', locale: 'hi-Latn' });
  });
});
