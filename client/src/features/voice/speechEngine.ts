import { recordLatency } from '../../shared/latency';
import type { LocaleCode } from '@shared/types';
import { getLocaleDefinition } from '@shared/locales';
import { apiUrl } from '../../shared/api';

export type SpeechStatus = 'idle' | 'listening' | 'speaking' | 'paused';

export interface SpeechSegment {
  id?: string;
  text: string;
  storyId?: string;
}

// A Hindi script segment needs a Hindi voice even in a Hinglish conversation.
function speechLocaleForSegment(locale: LocaleCode, text: string): LocaleCode {
  return /\p{Script=Devanagari}/u.test(text) && (locale === 'hi' || locale === 'hi-Latn') ? 'hi' : locale;
}

export function splitSpeechText(text: string): string[] {
  const segments: string[] = [];
  for (const sentence of text.split(/(?<=[.।!?])\s+|\n+/).map(value => value.trim()).filter(Boolean)) {
    let remainder = sentence;
    while (remainder.length > 3000) {
      const space = remainder.lastIndexOf(' ', 3000);
      const end = space > 0 ? space : 3000;
      segments.push(remainder.slice(0, end));
      remainder = remainder.slice(end).trimStart();
    }
    if (remainder) segments.push(remainder);
  }
  return segments;
}

interface SpeechRecognitionAlternativeLike {
  transcript: string;
}
interface SpeechRecognitionResultLike {
  isFinal: boolean;
  0: SpeechRecognitionAlternativeLike;
}
interface SpeechRecognitionEventLike {
  resultIndex: number;
  results: ArrayLike<SpeechRecognitionResultLike>;
}
interface SpeechRecognitionLike {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  onresult: ((ev: SpeechRecognitionEventLike) => void) | null;
  onerror: ((ev: { error: string }) => void) | null;
  onspeechend?: () => void;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

export function isSpeechRecognitionSupported(): boolean {
  if (typeof window === 'undefined') return false;
  const w = window as unknown as Record<string, unknown>;
  return Boolean(w.SpeechRecognition || w.webkitSpeechRecognition);
}

export function isSpeechSynthesisSupported(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window;
}

export function findStrictlyMatchingVoicesForLocale(locale: LocaleCode): SpeechSynthesisVoice[] {
  if (!isSpeechSynthesisSupported()) return [];
  const voices = window.speechSynthesis.getVoices();
  if (!voices || voices.length === 0) return [];
  const def = getLocaleDefinition(locale);
  const exactTags = new Set([
    def.bcp47.toLowerCase(),
    ...def.speech.ttsLangs.map((l) => l.toLowerCase()),
  ]);
  const primaryLangs = new Set(
    [def.bcp47, def.code, ...def.speech.ttsLangs].map((l) => l.toLowerCase().split('-')[0])
  );

  const matching = voices.filter((v) => {
    const vLang = v.lang.toLowerCase();
    return exactTags.has(vLang) || primaryLangs.has(vLang.split('-')[0]);
  });

  // Prioritize Google / OS native voices matching the exact locale (e.g., Google हिन्दी / Lekha for hi-IN)
  return matching.sort((a, b) => {
    const aExact = exactTags.has(a.lang.toLowerCase()) ? 2 : 0;
    const bExact = exactTags.has(b.lang.toLowerCase()) ? 2 : 0;
    const aQuality = /google/i.test(a.name) ? 2 : /lekha|heera|swara|natural|enhanced|premium/i.test(a.name) ? 1 : 0;
    const bQuality = /google/i.test(b.name) ? 2 : /lekha|heera|swara|natural|enhanced|premium/i.test(b.name) ? 1 : 0;
    return bExact + bQuality - (aExact + aQuality);
  });
}

// Browsers often populate voices asynchronously after the page first loads.
export async function waitForMatchingVoice(locale: LocaleCode): Promise<SpeechSynthesisVoice | null> {
  if (!isSpeechSynthesisSupported()) return null;
  const synth = window.speechSynthesis;
  const existing = findStrictlyMatchingVoicesForLocale(locale)[0];
  if (existing) return existing;
  return new Promise((resolve) => {
    let timer: number;
    const finish = () => {
      window.clearTimeout(timer);
      synth.removeEventListener('voiceschanged', onChange);
      resolve(findStrictlyMatchingVoicesForLocale(locale)[0] ?? null);
    };
    const onChange = () => { if (findStrictlyMatchingVoicesForLocale(locale).length) finish(); };
    synth.addEventListener('voiceschanged', onChange);
    timer = window.setTimeout(finish, 1200);
    onChange();
  });
}

export function getInstalledVoicesForLocale(locale: LocaleCode): SpeechSynthesisVoice[] {
  const matching = findStrictlyMatchingVoicesForLocale(locale);
  if (matching.length > 0) return matching;
  if (!isSpeechSynthesisSupported()) return [];
  return window.speechSynthesis.getVoices().slice(0, 8);
}

/**
 * Returns true when at least one system TTS voice matches the given locale.
 * Use this to show a "voice not installed" warning in the UI.
 */
export function hasVoicesForLocale(locale: LocaleCode): boolean {
  return findStrictlyMatchingVoicesForLocale(locale).length > 0;
}

let wakeAudioContext: AudioContext | undefined;

export function prepareWakeAudio(): void {
  if (typeof window === 'undefined') return;
  try {
    const Ctx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctx) return;
    wakeAudioContext ??= new Ctx();
    void wakeAudioContext.resume().catch(() => {});
  } catch {
    // Some browsers don't allow background audio.
  }
}

export function playWakeChime(): void {
  const ctx = wakeAudioContext;
  if (ctx?.state !== 'running') return;
  try {
    const now = ctx.currentTime;
    const notes = [523.25, 783.99];
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + idx * 0.08);
      gain.gain.setValueAtTime(0.001, now + idx * 0.08);
      gain.gain.exponentialRampToValueAtTime(0.08, now + idx * 0.08 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.08 + 0.14);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + idx * 0.08);
      osc.stop(now + idx * 0.08 + 0.15);
    });
  } catch {
    // AudioContext optional in headless environments
  }
}

const WAKE_QUESTIONS_BY_LOCALE: Record<LocaleCode, string> = {
  en: 'What do you want to know?',
  hi: 'आप क्या जानना चाहते हैं?',
  'hi-Latn': 'Aap kya jaanna chahte hain?',
  bn: 'আপনি কী জানতে চান?',
  ta: 'நீங்கள் என்ன தெரிந்து கொள்ள விரும்புகிறீர்கள்?',
  te: 'మీరు ఏమి తెలుసుకోవాలనుకుంటున్నారు?',
  mr: 'तुम्हाला काय जाणून घ्यायचे आहे?',
  gu: 'તમે શું જાણવા માંગો છો?',
  pa: 'ਤੁਸੀਂ ਕੀ ਜਾਣਨਾ ਚਾਹੁੰਦੇ ਹੋ?',
  ur: 'آپ کیا جاننا چاہتے ہیں؟',
  kn: 'ನೀವು ಏನು ತಿಳಿದುಕೊಳ್ಳಲು ಬಯಸುತ್ತೀರಿ?',
  ml: 'നിങ്ങൾക്ക് എന്താണ് അറിയേണ്ടത്?',
  or: 'ଆପଣ କଣ ଜାଣିବାକୁ ଚାହୁଁଛନ୍ତି?',
  as: 'আপুনি কি জানিব বিচাৰে?',
  es: '¿Qué quieres saber?',
  fr: 'Que voulez-vous savoir ?',
  de: 'Was möchten Sie wissen?',
  pt: 'O que você quer saber?',
  ar: 'ماذا تريد أن تعرف؟',
  zh: '你想知道什么？',
  ja: '何を知りたいですか？',
  ko: '무엇을 알고 싶으신가요?',
};

export function extractWakeWordCommand(rawTranscript: string): {
  woke: boolean;
  trailingQuery: string;
} {
  const normalized = rawTranscript.replace(/\s+/g, ' ').trim();
  const wakeRegex =
    /(?:^|[\s,.;:!?।])(?:(?:(?:hey|ok|okay|hi|suno|hello|namaste|namaskar|bhai|yaar|good\s+(?:morning|afternoon|evening)|हे|हेलो|हाय|सुनो|नमस्ते|नमस्कार|प्रणाम|जी|भाई|यार)[,\s]+)?(?:flash\s*ai|flash\s*eye|flash\s*a\.?\s*i\.?|फ़?्ल[ैे]श(?:\s*(?:ए\s*आई|एआइ|एआई))?)|(?:hey|hi|hello|okay|ok|suno|namaste|namaskar|bhai|yaar|good\s+(?:morning|afternoon|evening)|हे|हेलो|हाय|सुनो|नमस्ते|नमस्कार|प्रणाम|जी|भाई|यार)[,\s]+flash)(?=$|[\s,.;:!?।])/i;
  const match = wakeRegex.exec(normalized);
  if (!match) return { woke: false, trailingQuery: '' };
  const after = normalized.slice(match.index + match[0].length).replace(/^[\s,.:;!?-]+/, '').trim();
  return { woke: true, trailingQuery: after };
}

export function buildWakeReply(
  rawTranscript: string,
  conversationLanguage: LocaleCode = 'en'
): { text: string; locale: LocaleCode } {
  const normalized = rawTranscript.replace(/\s+/g, ' ').trim();
  const lower = normalized.toLowerCase();

  let locale: LocaleCode = conversationLanguage;
  if (/[\u0900-\u097F]/.test(normalized)) {
    const marathiWords = /(?:^|[^\p{L}\p{M}])(?:आहे|काय|बातम्या|सांगा|झाले|मला)(?=$|[^\p{L}\p{M}])/u;
    locale = marathiWords.test(normalized) || conversationLanguage === 'mr' ? 'mr' : 'hi';
  } else if (/\b(suno|namaste|namaskar|pranam|bhai|yaar|dost|kya|haan|han|sun|bata|batao|bolo|acha|accha|kaise)\b/i.test(lower)) {
    locale = 'hi-Latn';
  }

  const isCasualHindi = /(?:^|[\s,])(?:सुनो|भाई|यार|दोस्त|अरे|बोलो)(?=$|[\s,.!?।])/u.test(normalized)
    || /\b(suno|bhai|yaar|dost|arey|abe)\b/i.test(lower);
  const isNamaste = /(?:नमस्ते|नमस्कार|प्रणाम)/u.test(normalized) || /\b(namaste|namaskar|pranam)\b/i.test(lower);
  const isHello = /(?:हेलो)/u.test(normalized) || /\bhello\b/i.test(lower);
  const isHi = /(?:हाय)/u.test(normalized) || /\bhi\b/i.test(lower);
  const timeGreeting = /\bgood\s+(morning|afternoon|evening)\b/i.exec(lower)?.[1];

  if (locale === 'hi') {
    if (isCasualHindi) return { text: 'हाँ बताओ, क्या जानना चाहते हो?', locale };
    if (isNamaste) return { text: 'नमस्ते! आप क्या जानना चाहते हैं?', locale };
    if (isHello || isHi) return { text: 'हेलो! आप क्या जानना चाहते हैं?', locale };
    return { text: WAKE_QUESTIONS_BY_LOCALE.hi, locale };
  }

  if (locale === 'hi-Latn') {
    if (isCasualHindi) return { text: 'Haan batao, kya jaanna chahte ho?', locale };
    if (isNamaste) return { text: 'Namaste! Aap kya jaanna chahte hain?', locale };
    if (isHello || isHi) return { text: 'Hello! Aap kya jaanna chahte hain?', locale };
    return { text: WAKE_QUESTIONS_BY_LOCALE['hi-Latn'], locale };
  }

  if (locale === 'en') {
    if (timeGreeting) {
      const cap = timeGreeting[0].toUpperCase() + timeGreeting.slice(1).toLowerCase();
      return { text: `Good ${cap}! What do you want to know?`, locale };
    }
    if (isNamaste) return { text: 'Namaste! What do you want to know?', locale };
    if (isHello) return { text: 'Hello! What do you want to know?', locale };
    if (isHi) return { text: 'Hi! What do you want to know?', locale };
    return { text: WAKE_QUESTIONS_BY_LOCALE.en, locale };
  }

  return { text: WAKE_QUESTIONS_BY_LOCALE[locale] || WAKE_QUESTIONS_BY_LOCALE.en, locale };
}

export class WakeWordListener {
  private recognition: SpeechRecognitionLike | null = null;
  private active = false;
  private paused = false;
  private restartTimer: number | null = null;
  private wakeTimer: number | null = null;
  private networkFailures = 0;
  private locale: LocaleCode = 'en';
  private lastWakeTranscript = '';

  public onWake?: (trailingQuery: string) => void;
  public onError?: (reason: 'denied' | 'unsupported' | 'failed') => void;

  public getLastWakeTranscript(): string {
    return this.lastWakeTranscript;
  }

  public start(locale: LocaleCode): boolean {
    const w = window as unknown as {
      SpeechRecognition?: new () => SpeechRecognitionLike;
      webkitSpeechRecognition?: new () => SpeechRecognitionLike;
    };
    const Ctor = w.SpeechRecognition || w.webkitSpeechRecognition;
    if (!Ctor) {
      this.onError?.('unsupported');
      return false;
    }

    this.locale = locale;
    this.active = true;
    this.paused = false;
    this.networkFailures = 0;
    this.spawnRecognizer(Ctor);
    return this.active;
  }

  private spawnRecognizer(Ctor: new () => SpeechRecognitionLike): void {
    if (!this.active || this.paused) return;
    this.clearTimers();

    try {
      const rec = new Ctor();
      const def = getLocaleDefinition(this.locale);
      rec.lang = def.speech.sttLangs[0] || 'en-IN';
      rec.continuous = true;
      rec.interimResults = true;

      let consumed = 0;
      let wakeQuery: string | null = null;
      let interimQuery: string | null = null;
      let previousGreeting = '';
      const finishWake = (query: string, spokenTranscript: string) => {
        if (!this.active || this.paused || this.recognition !== rec || wakeQuery !== null) return;
        wakeQuery = query;
        this.lastWakeTranscript = spokenTranscript;
        if (this.wakeTimer !== null) window.clearTimeout(this.wakeTimer);
        this.wakeTimer = null;
        try { rec.stop(); } catch { rec.onend?.(); }
      };
      rec.onresult = (event) => {
        if (!this.active || this.paused || this.recognition !== rec || wakeQuery !== null) return;
        this.networkFailures = 0;
        const results = Array.from(event.results);
        // Interim phrases are often revised as the speaker finishes the question.
        while (consumed < results.length && results[consumed].isFinal) {
          const text = results[consumed++][0].transcript.trim();
          const combined = `${previousGreeting} ${text}`.trim();
          const wake = extractWakeWordCommand(combined);
          previousGreeting = /^(?:hey|hi|hello|okay|ok|suno|namaste|namaskar|bhai|yaar|good\s+(?:morning|afternoon|evening)|हे|हेलो|हाय|सुनो|नमस्ते|नमस्कार|प्रणाम|जी|भाई|यार)[,.!?।]*$/i.test(text)
            ? text.replace(/[,.!?।]+$/, '')
            : '';
          if (!wake.woke) continue;
          finishWake([wake.trailingQuery, ...results.slice(consumed).map(r => r[0].transcript)].join(' ').trim(), combined);
          return;
        }
        // Some browser recognizers do not finalize a short wake phrase until much later.
        // Wait for a brief pause so a question spoken in the same breath is retained.
        const interim = results.slice(consumed).map(r => r[0].transcript).join(' ');
        const combinedInterim = `${previousGreeting} ${interim}`.trim();
        const wake = extractWakeWordCommand(combinedInterim);
        const nextQuery = wake.woke ? wake.trailingQuery : null;
        if (nextQuery === interimQuery) return;
        interimQuery = nextQuery;
        if (wake.woke) this.lastWakeTranscript = combinedInterim;
        if (this.wakeTimer !== null) window.clearTimeout(this.wakeTimer);
        this.wakeTimer = wake.woke ? window.setTimeout(() => finishWake(wake.trailingQuery, combinedInterim), 1200) : null;
      };

      rec.onerror = (ev) => {
        if (this.recognition !== rec) return;
        if (ev.error === 'not-allowed' || ev.error === 'service-not-allowed' || ev.error === 'audio-capture') {
          this.stop();
          this.onError?.('denied');
        } else if (ev.error === 'network' && ++this.networkFailures >= 3) {
          this.stop();
          this.onError?.('failed');
        }
      };

      rec.onend = () => {
        if (this.recognition !== rec) return;
        if (this.wakeTimer !== null) window.clearTimeout(this.wakeTimer);
        this.wakeTimer = null;
        this.recognition = null;
        if (!this.active || this.paused) return;
        const query = wakeQuery ?? interimQuery;
        if (query !== null) {
          this.paused = true;
          this.onWake?.(query);
        } else {
          this.restartTimer = window.setTimeout(() => this.spawnRecognizer(Ctor), 450);
        }
      };

      this.recognition = rec;
      rec.start();
    } catch {
      this.stop();
      this.onError?.('failed');
    }
  }

  private clearTimers(): void {
    if (this.wakeTimer !== null) {
      window.clearTimeout(this.wakeTimer);
      this.wakeTimer = null;
    }
    if (this.restartTimer !== null) {
      window.clearTimeout(this.restartTimer);
      this.restartTimer = null;
    }
  }

  public pause(): void {
    this.paused = true;
    this.clearTimers();
    if (this.recognition) {
      try {
        this.recognition.stop();
      } catch {
        // ignore
      }
      this.recognition = null;
    }
  }

  public resume(locale?: LocaleCode): void {
    if (!this.active) return;
    if (locale) this.locale = locale;
    if (!this.paused) return;
    this.paused = false;
    const w = window as unknown as {
      SpeechRecognition?: new () => SpeechRecognitionLike;
      webkitSpeechRecognition?: new () => SpeechRecognitionLike;
    };
    const Ctor = w.SpeechRecognition || w.webkitSpeechRecognition;
    if (Ctor) {
      this.restartTimer = window.setTimeout(() => this.spawnRecognizer(Ctor), 450);
    }
  }

  public stop(): void {
    this.active = false;
    this.paused = false;
    this.clearTimers();
    if (this.recognition) {
      try {
        this.recognition.stop();
      } catch {
        // ignore
      }
      this.recognition = null;
    }
  }
}

export class FlashSpeechController {
  private recognition: SpeechRecognitionLike | null = null;
  private segmentQueue: SpeechSegment[] = [];
  private activeIdx = -1;
  private isPausedState = false;
  private isStoppedState = true;
  private fallbackTimer: number | null = null;
  private audioRequest: AbortController | null = null;
  private audio: HTMLAudioElement | null = null;
  public onPlaybackError?: () => void;
  private currentUtterance: SpeechSynthesisUtterance | null = null;
  private rate = 1;
  private voiceURI = '';
  private locale: LocaleCode = 'en';
  private localOnly = false;
  private chimeOnFailure = false;

  public onSegmentChange?: (index: number, segment: SpeechSegment | null) => void;
  public onPlaybackComplete?: () => void;
  private prefetched: { index: number; request: AbortController; blob: Promise<Blob | null> } | null = null;
  public onStatusChange?: (status: SpeechStatus) => void;

  public startListening(params: {
    locale: LocaleCode;
    onTranscript: (text: string, isFinal: boolean) => void;
    onError: (reason: 'denied' | 'unsupported' | 'failed', detail: string) => void;
    onEnd: () => void;
  }): boolean {
    this.stopSpeaking();

    const w = window as unknown as {
      SpeechRecognition?: new () => SpeechRecognitionLike;
      webkitSpeechRecognition?: new () => SpeechRecognitionLike;
    };
    const Ctor = w.SpeechRecognition || w.webkitSpeechRecognition;
    if (!Ctor) {
      params.onError('unsupported', 'Web SpeechRecognition API is not available in this browser.');
      return false;
    }

    try {
      const rec = new Ctor();
      const def = getLocaleDefinition(params.locale);
      rec.lang = def.speech.sttLangs[0] || def.bcp47;
      rec.interimResults = true;
      rec.continuous = false;

      let submitted = false;
      rec.onspeechend = () => {
        if (this.recognition === rec) rec.stop();
      };
      rec.onresult = (event) => {
        if (submitted || this.recognition !== rec) return;
        const results = Array.from(event.results);
        const transcript = results.map(result => result[0].transcript.trim()).join(' ').trim();
        submitted = results.length > 0 && results.every(result => result.isFinal);
        params.onTranscript(transcript, submitted);
      };

      rec.onerror = (ev) => {
        const errCode = ev.error === 'not-allowed' || ev.error === 'service-not-allowed' ? 'denied' : 'failed';
        params.onError(errCode, ev.error || 'Speech recognition error');
      };

      rec.onend = () => {
        if (this.recognition !== rec) return;
        this.recognition = null;
        if (this.isStoppedState) this.onStatusChange?.('idle');
        params.onEnd();
      };

      this.recognition = rec;
      this.onStatusChange?.('listening');
      rec.start();
      return true;
    } catch (err) {
      params.onError('failed', err instanceof Error ? err.message : 'Unable to start microphone');
      return false;
    }
  }

  public stopListening(): void {
    if (this.recognition) {
      try {
        this.recognition.stop();
      } catch {
        // Ignore stop race
      }
      this.recognition = null;
    }
    if (this.isStoppedState) {
      this.onStatusChange?.('idle');
    }
  }

  public speakSegments(params: {
    segments: SpeechSegment[];
    locale: LocaleCode;
    rate?: number;
    voiceURI?: string;
    startIndex?: number;
    localOnly?: boolean;
    chimeOnFailure?: boolean;
  }): void {
    this.stopSpeaking();
    if (params.segments.length === 0) return;

    this.segmentQueue = params.segments;
    this.locale = params.locale;
    this.rate = params.rate ?? 1;
    this.voiceURI = params.voiceURI ?? '';
    this.localOnly = params.localOnly ?? false;
    this.chimeOnFailure = params.chimeOnFailure ?? false;
    this.isPausedState = false;
    this.isStoppedState = false;
    this.playFromIndex(params.startIndex ?? 0);
  }

  private clearTimer(): void {
    if (this.fallbackTimer !== null) {
      window.clearTimeout(this.fallbackTimer);
      this.fallbackTimer = null;
    }
  }

  private playFromIndex(idx: number): void {
    this.clearTimer();
    if (this.isStoppedState || idx >= this.segmentQueue.length) {
      this.isStoppedState = true;
      this.activeIdx = -1;
      this.onSegmentChange?.(-1, null);
      this.onStatusChange?.('idle');
      this.onPlaybackComplete?.();
      return;
    }

    this.activeIdx = idx;
    const segment = this.segmentQueue[idx];
    this.onSegmentChange?.(idx, segment);
    const segmentLocale = speechLocaleForSegment(this.locale, segment.text);
    // Honour a selected Hindi voice. On Chrome, prefer its Google Hindi voice
    // when available; fall back to system audio if browser speech fails.
    if (!this.localOnly && segmentLocale === 'hi') {
      const matching = findStrictlyMatchingVoicesForLocale('hi');
      const preferred = matching.find(voice => voice.voiceURI === this.voiceURI) ||
        matching.find(voice => /google/i.test(voice.name));
      if (preferred) this.playNativeSegment(segment, idx, false);
      else void this.playAudioSegment(segment, idx, true);
      return;
    }
    this.playNativeSegment(segment, idx, false);
  }

  private playNativeSegment(segment: SpeechSegment, idx: number, audioAlreadyTried: boolean): void {
    const segmentLocale = speechLocaleForSegment(this.locale, segment.text);
    let nativeHandled = false;
    const fallback = () => {
      this.currentUtterance = null;
      this.clearTimer();
      if (isSpeechSynthesisSupported()) window.speechSynthesis.cancel();
      if (this.localOnly) {
        playWakeChime();
        this.fallbackTimer = window.setTimeout(() => this.playFromIndex(idx + 1), 260);
        return;
      }
      if (audioAlreadyTried) {
        if (this.chimeOnFailure) {
          playWakeChime();
          this.fallbackTimer = window.setTimeout(() => this.playFromIndex(idx + 1), 260);
        } else {
          this.playbackFailed();
        }
      } else {
        void this.playAudioSegment(segment, idx, false);
      }
    };

    if (isSpeechSynthesisSupported()) {
      try {
        const utter = new SpeechSynthesisUtterance(segment.text);
        const def = getLocaleDefinition(segmentLocale);
        const primaryLang = def.bcp47.toLowerCase().split('-')[0];
        utter.lang = def.speech.ttsLangs[0] || def.bcp47;
        utter.rate = this.rate;
        utter.pitch = 1;
        const voices = window.speechSynthesis.getVoices();
        const picked = voices.find((v) => v.voiceURI === this.voiceURI && (!this.localOnly || v.localService));
        if (picked && picked.lang.toLowerCase().startsWith(primaryLang)) {
          utter.voice = picked;
        } else {
          // Only bind a voice object when it strictly matches this.locale (never bind an English voice onto Hindi text!)
          const matching = findStrictlyMatchingVoicesForLocale(segmentLocale).find((v) => !this.localOnly || v.localService);
          if (matching) utter.voice = matching;
        }

        if (!utter.voice && ['hi', 'hi-Latn', 'en'].includes(segmentLocale)) {
          fallback();
          return;
        }
        this.currentUtterance = utter;
        const started = performance.now();
        utter.onstart = () => {
          if (this.currentUtterance !== utter) return;
          recordLatency('speech-start', started);
          this.clearTimer();
          if (this.localOnly) this.fallbackTimer = window.setTimeout(fallback, 5000);
          this.onStatusChange?.('speaking');
        };
        utter.onend = () => {
          if (this.currentUtterance !== utter || this.isStoppedState || this.isPausedState || nativeHandled) return;
          nativeHandled = true;
          this.playFromIndex(idx + 1);
        };
        utter.onerror = () => {
          if (this.currentUtterance === utter && !this.isStoppedState && !this.isPausedState && !nativeHandled) fallback();
        };

        // Remote browser voices can need several seconds to initialise.
        const remoteVoice = utter.voice?.localService === false || /google/i.test(utter.voice?.name || '');
        this.fallbackTimer = window.setTimeout(fallback, remoteVoice ? 8000 : 2500);
        window.speechSynthesis.speak(utter);
        return;
      } catch {
        // The local audio route also works when the browser speech engine fails.
      }
    }
    fallback();
  }

  private async fetchAudio(text: string, signal: AbortSignal): Promise<Blob> {
    const response = await fetch(apiUrl('/api/voice/speak'), {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text, language: speechLocaleForSegment(this.locale, text) }),
      signal: AbortSignal.any([signal, AbortSignal.timeout(this.chimeOnFailure ? 4000 : 24000)]),
    });
    if (!response.ok) throw new Error('Audio unavailable');
    return response.blob();
  }

  private async playAudioSegment(segment: SpeechSegment, idx: number, fallbackToBrowser: boolean): Promise<void> {
    const started = performance.now();
    const request = new AbortController();
    this.audioRequest = request;
    const failOrFallback = () => {
      if (fallbackToBrowser) {
        this.playNativeSegment(segment, idx, true);
      } else if (this.chimeOnFailure) {
        playWakeChime();
        this.fallbackTimer = window.setTimeout(() => this.playFromIndex(idx + 1), 260);
      } else {
        this.playbackFailed();
      }
    };
    try {
      if (!['hi', 'hi-Latn', 'en'].includes(speechLocaleForSegment(this.locale, segment.text))) throw new Error('Voice unavailable');
      const ready = this.prefetched;
      this.prefetched = null;
      const buffered = ready?.index === idx ? await ready.blob : null;
      if (request.signal.aborted) return;
      const blob = buffered || await this.fetchAudio(segment.text, request.signal);
      if (request.signal.aborted) return;
      const audio = new Audio(URL.createObjectURL(blob));
      this.audio = audio;
      audio.preservesPitch = true;
      audio.playbackRate = this.rate;
      audio.onended = () => {
        if (this.audio !== audio) return;
        this.clearAudio();
        this.playFromIndex(idx + 1);
      };
      audio.onerror = () => {
        if (this.audio !== audio) return;
        this.clearAudio();
        failOrFallback();
      };
      await audio.play();
      if (this.audio !== audio) return;
      recordLatency('speech-start', started);
      this.onStatusChange?.('speaking');
      const next = this.segmentQueue[idx + 1];
      if (next) {
        const request = new AbortController();
        this.prefetched = { index: idx + 1, request, blob: this.fetchAudio(next.text, request.signal).catch(() => null) };
      }
    } catch {
      if (!request.signal.aborted) {
        this.clearAudio();
        failOrFallback();
      }
    }
  }

  private playbackFailed(): void {
    this.stopSpeaking();
    this.onPlaybackError?.();
  }

  private clearAudio(): void {
    this.audioRequest?.abort();
    this.audioRequest = null;
    if (this.audio) {
      this.audio.onended = this.audio.onerror = null;
      this.audio.pause();
      URL.revokeObjectURL(this.audio.src);
      this.audio = null;
    }
  }

  public appendReply(text: string): boolean {
    if (this.isStoppedState) return false;
    const sentences = splitSpeechText(text);
    this.segmentQueue.push(...sentences.map(text => ({ text })));
    return true;
  }

  public pauseSpeaking(): void {
    if (this.isStoppedState || this.isPausedState) return;
    this.isPausedState = true;
    this.prefetched?.request.abort();
    this.prefetched = null;
    this.clearAudio();
    this.currentUtterance = null;
    this.clearTimer();
    if (isSpeechSynthesisSupported()) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // ignore
      }
    }
    this.onStatusChange?.('paused');
  }

  public resumeSpeaking(): void {
    if (!this.isPausedState || this.isStoppedState) return;
    this.isPausedState = false;
    const resumeIdx = this.activeIdx >= 0 ? this.activeIdx : 0;
    this.playFromIndex(resumeIdx);
  }

  public stopSpeaking(): void {
    this.prefetched?.request.abort();
    this.prefetched = null;
    this.clearAudio();
    this.isStoppedState = true;
    this.isPausedState = false;
    this.currentUtterance = null;
    this.activeIdx = -1;
    this.clearTimer();
    if (isSpeechSynthesisSupported()) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // ignore
      }
    }
    this.onSegmentChange?.(-1, null);
    this.onStatusChange?.('idle');
  }

  public getCurrentIndex(): number {
    return this.activeIdx;
  }
}
