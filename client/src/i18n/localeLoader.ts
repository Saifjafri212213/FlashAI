import type { LocaleCode } from '@shared/types';
import { en, type TranslationCatalog, type TranslationKey } from './catalogs/en';

export type { TranslationCatalog, TranslationKey };

const catalogCache: Partial<Record<LocaleCode, TranslationCatalog>> = {
  en,
};

const inFlight = new Map<LocaleCode, Promise<TranslationCatalog>>();

const LOCALE_IMPORTERS: Record<LocaleCode, () => Promise<TranslationCatalog>> = {
  en: async () => en,
  hi: async () => (await import('./catalogs/hi')).hi,
  'hi-Latn': async () => (await import('./catalogs/hi-Latn')).hiLatn,
  bn: async () => (await import('./catalogs/bn')).bn,
  ta: async () => (await import('./catalogs/ta')).ta,
  te: async () => (await import('./catalogs/te')).te,
  mr: async () => (await import('./catalogs/mr')).mr,
  gu: async () => (await import('./catalogs/gu')).gu,
  pa: async () => (await import('./catalogs/pa')).pa,
  ur: async () => (await import('./catalogs/ur')).ur,
  kn: async () => (await import('./catalogs/kn')).kn,
  ml: async () => (await import('./catalogs/ml')).ml,
  or: async () => (await import('./catalogs/or')).or,
  as: async () => (await import('./catalogs/as')).asCatalog,
  es: async () => (await import('./catalogs/es')).es,
  fr: async () => (await import('./catalogs/fr')).fr,
  de: async () => (await import('./catalogs/de')).de,
  pt: async () => (await import('./catalogs/pt')).pt,
  ar: async () => (await import('./catalogs/ar')).ar,
  zh: async () => (await import('./catalogs/zh')).zh,
  ja: async () => (await import('./catalogs/ja')).ja,
  ko: async () => (await import('./catalogs/ko')).ko,
};

export function getCachedCatalog(code: LocaleCode): TranslationCatalog {
  return catalogCache[code] ?? en;
}

export function isCatalogLoaded(code: LocaleCode): boolean {
  return Boolean(catalogCache[code]);
}

export async function ensureLocaleLoaded(code: LocaleCode): Promise<TranslationCatalog> {
  const existing = catalogCache[code];
  if (existing) return existing;

  const pending = inFlight.get(code);
  if (pending) return pending;

  const loader = LOCALE_IMPORTERS[code] ?? LOCALE_IMPORTERS.en;
  const promise = loader()
    .then((cat) => {
      catalogCache[code] = cat;
      inFlight.delete(code);
      return cat;
    })
    .catch(() => {
      inFlight.delete(code);
      return en;
    });
  inFlight.set(code, promise);
  return promise;
}
