import { measureProvider } from './providerLatency.js';
import type { LocaleCode } from '../../../shared/types.js';
import { env } from '../config/env.js';

const WISPR_ISO_MAP: Partial<Record<LocaleCode, string>> = {
  en: 'en',
  hi: 'hi',
  bn: 'bn',
  ta: 'ta',
  te: 'te',
  mr: 'mr',
  gu: 'gu',
  pa: 'pa',
  ur: 'ur',
  kn: 'kn',
  ml: 'ml',
  or: 'or',
  as: 'as',
  es: 'es',
  fr: 'fr',
  de: 'de',
  pt: 'pt',
  ar: 'ar',
  zh: 'zh',
  ja: 'ja',
  ko: 'ko',
};

export function isWisprFlowApiConfigured(): boolean {
  return Boolean(env.wisprFlowApiKey);
}

export async function warmupWisprFlowSession(): Promise<{ ok: boolean; configured: boolean }> {
  if (!env.wisprFlowApiKey) {
    return { ok: false, configured: false };
  }
  try {
    const res = await fetch(env.wisprFlowWarmupUrl, {
      method: 'GET',
      headers: { Authorization: `Bearer ${env.wisprFlowApiKey}` },
      signal: AbortSignal.timeout(2500),
    });
    return { ok: res.ok, configured: true };
  } catch {
    return { ok: false, configured: true };
  }
}

export function buildWisprTranscriptionPayload(params: {
  audioBase64: string;
  language?: LocaleCode;
  dictionaryContext?: string[];
}): Record<string, unknown> {
  const { audioBase64, language, dictionaryContext = [] } = params;
  const iso = language ? WISPR_ISO_MAP[language] : undefined;
  const mergedDictionary = Array.from(
    new Set([
      'FlashAI',
      'Hinglish',
      'Sensex',
      'Nifty',
      'Lok Sabha',
      'Perspective Radar',
      'Event DNA',
      ...dictionaryContext.filter((w) => w && w.trim().length > 1).slice(0, 20),
    ])
  );

  return {
    audio: audioBase64,
    ...(iso ? { language: [iso] } : {}),
    properties: {
      app: {
        name: 'FlashAI',
        type: 'ai',
      },
      dictionary_context: mergedDictionary,
    },
  };
}

export async function transcribeWithWisprFlow(params: {
  audioBase64: string;
  language?: LocaleCode;
  dictionaryContext?: string[];
}): Promise<{
  text: string;
  detectedLanguage?: string;
  provider: 'wispr-flow-api';
}> {
  if (!env.wisprFlowApiKey) {
    const err = new Error('WISPR_FLOW_API_KEY is not configured in server environment');
    (err as Error & { code?: string; status?: number }).code = 'WISPR_API_NOT_CONFIGURED';
    (err as Error & { status?: number }).status = 503;
    throw err;
  }

  return measureProvider('wispr', async () => {
    const payload = buildWisprTranscriptionPayload(params);
    const res = await fetch(env.wisprFlowApiUrl, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${env.wisprFlowApiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(10000),
    });
  
    const data = (await res.json().catch(() => ({}))) as {
      text?: string;
      detected_language?: string;
      error?: string;
      body?: { text?: string; detected_language?: string };
    };
  
    if (!res.ok) {
      const err = new Error(data.error || `Wispr Flow API HTTP ${res.status}`);
      (err as Error & { status?: number }).status = 502;
      throw err;
    }
  
    const text = (data.text || data.body?.text || '').trim();
    const detectedLanguage = data.detected_language || data.body?.detected_language;
    return {
      text,
      detectedLanguage,
      provider: 'wispr-flow-api',
    };
  });
}
