import { afterEach, describe, expect, it, vi } from 'vitest';
import { FlashSpeechController, waitForMatchingVoice } from '../features/voice/speechEngine';

const hindi = { lang: 'hi-IN', name: 'Hindi', voiceURI: 'hi-voice' } as SpeechSynthesisVoice;
const english = { lang: 'en-US', name: 'English', voiceURI: 'en-voice' } as SpeechSynthesisVoice;
const googleHindi = { lang: 'hi-IN', name: 'Google हिन्दी', voiceURI: 'google-hi', localService: false } as SpeechSynthesisVoice;

afterEach(() => { vi.useRealTimers(); vi.unstubAllGlobals(); });

describe('article speech', () => {
  it('waits for the browser voice list and selects a Hindi voice', async () => {
    vi.useFakeTimers();
    let voices: SpeechSynthesisVoice[] = [english];
    const events = new EventTarget();
    const synth = { getVoices: () => voices, addEventListener: events.addEventListener.bind(events), removeEventListener: events.removeEventListener.bind(events) };
    vi.stubGlobal('window', { speechSynthesis: synth, setTimeout, clearTimeout });
    const pending = waitForMatchingVoice('hi');
    voices = [english, hindi];
    events.dispatchEvent(new Event('voiceschanged'));
    expect(await pending).toBe(hindi);
  });

  it('does not choose an English voice when Hindi is unavailable', async () => {
    vi.useFakeTimers();
    const events = new EventTarget();
    vi.stubGlobal('window', { speechSynthesis: { getVoices: () => [english], addEventListener: events.addEventListener.bind(events), removeEventListener: events.removeEventListener.bind(events) }, setTimeout, clearTimeout });
    const pending = waitForMatchingVoice('hi');
    await vi.advanceTimersByTimeAsync(1200);
    expect(await pending).toBeNull();
  });

  it('falls back to a Hindi browser voice when local audio is unavailable', async () => {
    vi.useFakeTimers();
    class Utterance { lang = ''; rate = 1; voice: SpeechSynthesisVoice | null = null; onend: (() => void) | null = null; onerror: (() => void) | null = null; constructor(public text: string) {} }
    const speak = vi.fn();
    const cancel = vi.fn();
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('local audio unavailable')));
    vi.stubGlobal('SpeechSynthesisUtterance', Utterance);
    vi.stubGlobal('window', { speechSynthesis: { getVoices: () => [english, hindi], speak, cancel, speaking: false, pending: false }, setTimeout, clearTimeout });
    const controller = new FlashSpeechController();
    controller.speakSegments({ segments: [{ text: 'यह हिंदी समाचार है।' }], locale: 'hi', voiceURI: 'en-voice' });
    await vi.advanceTimersByTimeAsync(0);
    const utterance = speak.mock.calls[0][0] as Utterance;
    expect(utterance.text).toContain('हिंदी');
    expect(utterance.lang).toBe('hi-IN');
    expect(utterance.voice).toBe(hindi);
    (utterance as unknown as { onstart: () => void }).onstart();
    vi.advanceTimersByTime(15000);
    expect(controller.getCurrentIndex()).toBe(0);
    controller.stopSpeaking();
    expect(controller.getCurrentIndex()).toBe(-1);
  });

  it('sends Hindi article words to local audio before trying browser voices', async () => {
    const utterances: Array<{ onended: (() => void) | null; onerror: (() => void) | null; play: () => Promise<void>; pause: () => void; src: string; preservesPitch: boolean; playbackRate: number }> = [];
    class AudioMock {
      onended: (() => void) | null = null;
      onerror: (() => void) | null = null;
      preservesPitch = false;
      playbackRate = 1;
      constructor(public src: string) { utterances.push(this); }
      async play() {}
      pause() {}
    }
    const fetchAudio = vi.fn().mockResolvedValue({ ok: true, blob: async () => new Blob(['audio']) });
    const synth = { getVoices: () => [english, hindi], speak: vi.fn(), cancel: vi.fn() };
    vi.stubGlobal('fetch', fetchAudio);
    vi.stubGlobal('Audio', AudioMock);
    vi.stubGlobal('URL', { createObjectURL: () => 'blob:audio', revokeObjectURL: vi.fn() });
    vi.stubGlobal('window', { speechSynthesis: synth, setTimeout, clearTimeout });
    const controller = new FlashSpeechController();
    controller.speakSegments({ segments: [{ text: 'यह हिंदी समाचार है।' }, { text: 'आज की पूरी खबर।' }], locale: 'hi', voiceURI: 'en-voice' });
    await vi.waitFor(() => expect(utterances).toHaveLength(1));
    expect(JSON.parse(fetchAudio.mock.calls[0][1].body)).toEqual({ text: 'यह हिंदी समाचार है।', language: 'hi' });
    expect(synth.speak).not.toHaveBeenCalled();
    utterances[0].onended?.();
    await vi.waitFor(() => expect(utterances).toHaveLength(2));
    expect(JSON.parse(fetchAudio.mock.calls[1][1].body)).toEqual({ text: 'आज की पूरी खबर।', language: 'hi' });
    controller.stopSpeaking();
  });

  it('prefers Google Hindi in Chrome and lets a remote voice start', () => {
    vi.useFakeTimers();
    class Utterance { lang = ''; rate = 1; voice: SpeechSynthesisVoice | null = null; onstart: (() => void) | null = null; onend: (() => void) | null = null; onerror: (() => void) | null = null; constructor(public text: string) {} }
    const speak = vi.fn();
    const fetchAudio = vi.fn();
    vi.stubGlobal('fetch', fetchAudio);
    vi.stubGlobal('SpeechSynthesisUtterance', Utterance);
    vi.stubGlobal('window', { speechSynthesis: { getVoices: () => [english, hindi, googleHindi], speak, cancel: vi.fn() }, setTimeout, clearTimeout });
    const controller = new FlashSpeechController();
    controller.speakSegments({ segments: [{ text: 'यह हिंदी समाचार है।' }], locale: 'hi' });
    const utterance = speak.mock.calls[0][0] as Utterance;
    expect(utterance.voice).toBe(googleHindi);
    expect(utterance.text).toBe('यह हिंदी समाचार है।');
    vi.advanceTimersByTime(4000);
    expect(fetchAudio).not.toHaveBeenCalled();
    utterance.onstart?.();
    vi.advanceTimersByTime(10000);
    expect(fetchAudio).not.toHaveBeenCalled();
    controller.stopSpeaking();
    controller.speakSegments({ segments: [{ text: 'आज की खबर।' }], locale: 'hi', voiceURI: 'hi-voice' });
    expect((speak.mock.calls[1][0] as Utterance).voice).toBe(hindi);
    controller.stopSpeaking();
  });
});
