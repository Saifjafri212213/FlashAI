import type { LocaleCode } from './types.js';

export interface SpeechCapabilityProfile {
  sttSupported: 'native' | 'fallback' | 'limited';
  sttLangs: string[];
  ttsSupported: 'native' | 'fallback' | 'limited';
  ttsLangs: string[];
  mixedLanguageDetection: 'native' | 'gemini' | 'heuristic';
  noteKey: string;
}

export interface LocaleDefinition {
  code: LocaleCode;
  name: string;
  nativeName: string;
  bcp47: string;
  intlNumberLocale: string;
  dir: 'ltr' | 'rtl';
  script: string;
  fontStack: string;
  regionHint: string;
  speech: SpeechCapabilityProfile;
}

/**
 * Central Locale Registry for FlashAI.
 * Adding another language only requires adding an entry here and adding its catalog
 * in client/src/i18n/catalogs/<code >.ts (plus registering it in catalogs/index.ts).
 */
export const LOCALE_REGISTRY: LocaleDefinition[] = [
  {
    code: 'en',
    name: 'English (India)',
    nativeName: 'English',
    bcp47: 'en-IN',
    intlNumberLocale: 'en-IN',
    dir: 'ltr',
    script: 'Latin',
    fontStack: "'Inter', system-ui, sans-serif",
    regionHint: 'India / Global',
    speech: {
      sttSupported: 'native',
      sttLangs: ['en-IN', 'en-US', 'en-GB'],
      ttsSupported: 'native',
      ttsLangs: ['en-IN', 'en-US', 'en-GB'],
      mixedLanguageDetection: 'native',
      noteKey: 'speechCapNative',
    },
  },
  {
    code: 'hi',
    name: 'Hindi',
    nativeName: 'हिन्दी',
    bcp47: 'hi-IN',
    intlNumberLocale: 'hi-IN',
    dir: 'ltr',
    script: 'Devanagari',
    fontStack: "'Noto Sans Devanagari', 'Inter', sans-serif",
    regionHint: 'India',
    speech: {
      sttSupported: 'native',
      sttLangs: ['hi-IN'],
      ttsSupported: 'native',
      ttsLangs: ['hi-IN'],
      mixedLanguageDetection: 'native',
      noteKey: 'speechCapNative',
    },
  },
  {
    code: 'hi-Latn',
    name: 'Hinglish',
    nativeName: 'Hinglish',
    bcp47: 'en-IN',
    intlNumberLocale: 'en-IN',
    dir: 'ltr',
    script: 'Latin (Hindi+English)',
    fontStack: "'Inter', 'Noto Sans Devanagari', sans-serif",
    regionHint: 'India (Code-switched)',
    speech: {
      sttSupported: 'fallback',
      sttLangs: ['en-IN', 'hi-IN'],
      ttsSupported: 'fallback',
      ttsLangs: ['en-IN', 'hi-IN'],
      mixedLanguageDetection: 'native',
      noteKey: 'speechCapFallback',
    },
  },
  {
    code: 'bn',
    name: 'Bengali',
    nativeName: 'বাংলা',
    bcp47: 'bn-IN',
    intlNumberLocale: 'bn-IN',
    dir: 'ltr',
    script: 'Bengali',
    fontStack: "'Noto Sans Bengali', 'Inter', sans-serif",
    regionHint: 'India / Bangladesh',
    speech: {
      sttSupported: 'native',
      sttLangs: ['bn-IN', 'bn-BD'],
      ttsSupported: 'fallback',
      ttsLangs: ['bn-IN', 'bn-BD'],
      mixedLanguageDetection: 'heuristic',
      noteKey: 'speechCapFallback',
    },
  },
  {
    code: 'ta',
    name: 'Tamil',
    nativeName: 'தமிழ்',
    bcp47: 'ta-IN',
    intlNumberLocale: 'ta-IN',
    dir: 'ltr',
    script: 'Tamil',
    fontStack: "'Noto Sans Tamil', 'Inter', sans-serif",
    regionHint: 'India / Sri Lanka / Singapore',
    speech: {
      sttSupported: 'native',
      sttLangs: ['ta-IN'],
      ttsSupported: 'fallback',
      ttsLangs: ['ta-IN'],
      mixedLanguageDetection: 'heuristic',
      noteKey: 'speechCapFallback',
    },
  },
  {
    code: 'te',
    name: 'Telugu',
    nativeName: 'తెలుగు',
    bcp47: 'te-IN',
    intlNumberLocale: 'te-IN',
    dir: 'ltr',
    script: 'Telugu',
    fontStack: "'Noto Sans Telugu', 'Inter', sans-serif",
    regionHint: 'India',
    speech: {
      sttSupported: 'native',
      sttLangs: ['te-IN'],
      ttsSupported: 'fallback',
      ttsLangs: ['te-IN'],
      mixedLanguageDetection: 'heuristic',
      noteKey: 'speechCapFallback',
    },
  },
  {
    code: 'mr',
    name: 'Marathi',
    nativeName: 'मराठी',
    bcp47: 'mr-IN',
    intlNumberLocale: 'mr-IN',
    dir: 'ltr',
    script: 'Devanagari',
    fontStack: "'Noto Sans Devanagari', 'Inter', sans-serif",
    regionHint: 'India',
    speech: {
      sttSupported: 'native',
      sttLangs: ['mr-IN'],
      ttsSupported: 'fallback',
      ttsLangs: ['mr-IN', 'hi-IN'],
      mixedLanguageDetection: 'heuristic',
      noteKey: 'speechCapFallback',
    },
  },
  {
    code: 'gu',
    name: 'Gujarati',
    nativeName: 'ગુજરાતી',
    bcp47: 'gu-IN',
    intlNumberLocale: 'gu-IN',
    dir: 'ltr',
    script: 'Gujarati',
    fontStack: "'Noto Sans Gujarati', 'Inter', sans-serif",
    regionHint: 'India',
    speech: {
      sttSupported: 'native',
      sttLangs: ['gu-IN'],
      ttsSupported: 'fallback',
      ttsLangs: ['gu-IN'],
      mixedLanguageDetection: 'heuristic',
      noteKey: 'speechCapFallback',
    },
  },
  {
    code: 'pa',
    name: 'Punjabi',
    nativeName: 'ਪੰਜਾਬੀ',
    bcp47: 'pa-IN',
    intlNumberLocale: 'pa-IN',
    dir: 'ltr',
    script: 'Gurmukhi',
    fontStack: "'Noto Sans Gurmukhi', 'Inter', sans-serif",
    regionHint: 'India',
    speech: {
      sttSupported: 'fallback',
      sttLangs: ['pa-Guru-IN', 'pa-IN'],
      ttsSupported: 'limited',
      ttsLangs: ['pa-IN', 'hi-IN'],
      mixedLanguageDetection: 'heuristic',
      noteKey: 'speechCapLimited',
    },
  },
  {
    code: 'ur',
    name: 'Urdu',
    nativeName: 'اردو',
    bcp47: 'ur-PK',
    intlNumberLocale: 'ur-PK',
    dir: 'rtl',
    script: 'Perso-Arabic',
    fontStack: "'Noto Nastaliq Urdu', 'Noto Sans Arabic', 'Inter', sans-serif",
    regionHint: 'South Asia (RTL)',
    speech: {
      sttSupported: 'native',
      sttLangs: ['ur-PK', 'ur-IN'],
      ttsSupported: 'fallback',
      ttsLangs: ['ur-PK', 'ur-IN', 'hi-IN'],
      mixedLanguageDetection: 'heuristic',
      noteKey: 'speechCapFallback',
    },
  },
  {
    code: 'kn',
    name: 'Kannada',
    nativeName: 'ಕನ್ನಡ',
    bcp47: 'kn-IN',
    intlNumberLocale: 'kn-IN',
    dir: 'ltr',
    script: 'Kannada',
    fontStack: "'Noto Sans Kannada', 'Inter', sans-serif",
    regionHint: 'India',
    speech: {
      sttSupported: 'native',
      sttLangs: ['kn-IN'],
      ttsSupported: 'fallback',
      ttsLangs: ['kn-IN'],
      mixedLanguageDetection: 'heuristic',
      noteKey: 'speechCapFallback',
    },
  },
  {
    code: 'ml',
    name: 'Malayalam',
    nativeName: 'മലയാളം',
    bcp47: 'ml-IN',
    intlNumberLocale: 'ml-IN',
    dir: 'ltr',
    script: 'Malayalam',
    fontStack: "'Noto Sans Malayalam', 'Inter', sans-serif",
    regionHint: 'India',
    speech: {
      sttSupported: 'native',
      sttLangs: ['ml-IN'],
      ttsSupported: 'fallback',
      ttsLangs: ['ml-IN'],
      mixedLanguageDetection: 'heuristic',
      noteKey: 'speechCapFallback',
    },
  },
  {
    code: 'or',
    name: 'Odia',
    nativeName: 'ଓଡ଼ିଆ',
    bcp47: 'or-IN',
    intlNumberLocale: 'or-IN',
    dir: 'ltr',
    script: 'Odia',
    fontStack: "'Noto Sans Oriya', 'Inter', sans-serif",
    regionHint: 'India',
    speech: {
      sttSupported: 'limited',
      sttLangs: ['or-IN'],
      ttsSupported: 'limited',
      ttsLangs: ['or-IN', 'hi-IN'],
      mixedLanguageDetection: 'heuristic',
      noteKey: 'speechCapLimited',
    },
  },
  {
    code: 'as',
    name: 'Assamese',
    nativeName: 'অসমীয়া',
    bcp47: 'as-IN',
    intlNumberLocale: 'as-IN',
    dir: 'ltr',
    script: 'Bengali-Assamese',
    fontStack: "'Noto Sans Bengali', 'Inter', sans-serif",
    regionHint: 'India',
    speech: {
      sttSupported: 'limited',
      sttLangs: ['as-IN', 'bn-IN'],
      ttsSupported: 'limited',
      ttsLangs: ['as-IN', 'bn-IN'],
      mixedLanguageDetection: 'heuristic',
      noteKey: 'speechCapLimited',
    },
  },
  {
    code: 'es',
    name: 'Spanish',
    nativeName: 'Español',
    bcp47: 'es-ES',
    intlNumberLocale: 'es-ES',
    dir: 'ltr',
    script: 'Latin',
    fontStack: "'Inter', system-ui, sans-serif",
    regionHint: 'Europe / Americas',
    speech: {
      sttSupported: 'native',
      sttLangs: ['es-ES', 'es-MX'],
      ttsSupported: 'native',
      ttsLangs: ['es-ES', 'es-MX'],
      mixedLanguageDetection: 'gemini',
      noteKey: 'speechCapNative',
    },
  },
  {
    code: 'fr',
    name: 'French',
    nativeName: 'Français',
    bcp47: 'fr-FR',
    intlNumberLocale: 'fr-FR',
    dir: 'ltr',
    script: 'Latin',
    fontStack: "'Inter', system-ui, sans-serif",
    regionHint: 'Europe / Africa / Americas',
    speech: {
      sttSupported: 'native',
      sttLangs: ['fr-FR', 'fr-CA'],
      ttsSupported: 'native',
      ttsLangs: ['fr-FR', 'fr-CA'],
      mixedLanguageDetection: 'gemini',
      noteKey: 'speechCapNative',
    },
  },
  {
    code: 'de',
    name: 'German',
    nativeName: 'Deutsch',
    bcp47: 'de-DE',
    intlNumberLocale: 'de-DE',
    dir: 'ltr',
    script: 'Latin',
    fontStack: "'Inter', system-ui, sans-serif",
    regionHint: 'DACH',
    speech: {
      sttSupported: 'native',
      sttLangs: ['de-DE'],
      ttsSupported: 'native',
      ttsLangs: ['de-DE'],
      mixedLanguageDetection: 'gemini',
      noteKey: 'speechCapNative',
    },
  },
  {
    code: 'pt',
    name: 'Portuguese',
    nativeName: 'Português',
    bcp47: 'pt-BR',
    intlNumberLocale: 'pt-BR',
    dir: 'ltr',
    script: 'Latin',
    fontStack: "'Inter', system-ui, sans-serif",
    regionHint: 'Brazil / Portugal',
    speech: {
      sttSupported: 'native',
      sttLangs: ['pt-BR', 'pt-PT'],
      ttsSupported: 'native',
      ttsLangs: ['pt-BR', 'pt-PT'],
      mixedLanguageDetection: 'gemini',
      noteKey: 'speechCapNative',
    },
  },
  {
    code: 'ar',
    name: 'Arabic',
    nativeName: 'العربية',
    bcp47: 'ar-SA',
    intlNumberLocale: 'ar-SA',
    dir: 'rtl',
    script: 'Arabic',
    fontStack: "'Noto Sans Arabic', 'Inter', sans-serif",
    regionHint: 'MENA (RTL)',
    speech: {
      sttSupported: 'native',
      sttLangs: ['ar-SA', 'ar-AE', 'ar-EG'],
      ttsSupported: 'native',
      ttsLangs: ['ar-SA', 'ar-EG'],
      mixedLanguageDetection: 'gemini',
      noteKey: 'speechCapNative',
    },
  },
  {
    code: 'zh',
    name: 'Chinese',
    nativeName: '中文',
    bcp47: 'zh-CN',
    intlNumberLocale: 'zh-CN',
    dir: 'ltr',
    script: 'Han',
    fontStack: "'Noto Sans SC', 'Inter', sans-serif",
    regionHint: 'China / Global',
    speech: {
      sttSupported: 'native',
      sttLangs: ['zh-CN', 'zh-TW'],
      ttsSupported: 'native',
      ttsLangs: ['zh-CN', 'zh-TW'],
      mixedLanguageDetection: 'gemini',
      noteKey: 'speechCapNative',
    },
  },
  {
    code: 'ja',
    name: 'Japanese',
    nativeName: '日本語',
    bcp47: 'ja-JP',
    intlNumberLocale: 'ja-JP',
    dir: 'ltr',
    script: 'Japanese',
    fontStack: "'Noto Sans JP', 'Inter', sans-serif",
    regionHint: 'Japan',
    speech: {
      sttSupported: 'native',
      sttLangs: ['ja-JP'],
      ttsSupported: 'native',
      ttsLangs: ['ja-JP'],
      mixedLanguageDetection: 'gemini',
      noteKey: 'speechCapNative',
    },
  },
  {
    code: 'ko',
    name: 'Korean',
    nativeName: '한국어',
    bcp47: 'ko-KR',
    intlNumberLocale: 'ko-KR',
    dir: 'ltr',
    script: 'Hangul',
    fontStack: "'Noto Sans KR', 'Inter', sans-serif",
    regionHint: 'South Korea',
    speech: {
      sttSupported: 'native',
      sttLangs: ['ko-KR'],
      ttsSupported: 'native',
      ttsLangs: ['ko-KR'],
      mixedLanguageDetection: 'gemini',
      noteKey: 'speechCapNative',
    },
  },
];

export const LOCALE_MAP: Record<LocaleCode, LocaleDefinition> = Object.fromEntries(
  LOCALE_REGISTRY.map((locale) => [locale.code, locale])
) as Record<LocaleCode, LocaleDefinition>;

export function getLocaleDefinition(code: string | undefined): LocaleDefinition {
  if (code && code in LOCALE_MAP) {
    return LOCALE_MAP[code as LocaleCode];
  }
  return LOCALE_MAP.en;
}

export function detectBestLocaleFromBrowser(browserLangs?: readonly string[]): LocaleCode {
  const candidates = browserLangs && browserLangs.length > 0 ? browserLangs : ['en-IN'];
  for (const raw of candidates) {
    const lower = raw.toLowerCase();
    if (lower === 'hi-latn' || lower === 'hinglish') return 'hi-Latn';
    const base = lower.split('-')[0];
    if (base in LOCALE_MAP) {
      return base as LocaleCode;
    }
  }
  return 'en';
}

export function formatLocaleDate(
  isoDate: string,
  localeCode: LocaleCode,
  timeZone: string = 'Asia/Kolkata'
): string {
  const def = getLocaleDefinition(localeCode);
  const parsed = new Date(isoDate);
  if (Number.isNaN(parsed.getTime())) return isoDate;
  try {
    return new Intl.DateTimeFormat(def.bcp47, {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      timeZone,
    }).format(parsed);
  } catch {
    return parsed.toISOString();
  }
}

export function formatLocaleNumber(value: number, localeCode: LocaleCode): string {
  const def = getLocaleDefinition(localeCode);
  try {
    return new Intl.NumberFormat(def.intlNumberLocale).format(value);
  } catch {
    return String(value);
  }
}
