import type { LocaleCode } from '@shared/types';
import { en, type TranslationCatalog, type TranslationKey } from './en';
import { hi } from './hi';
import { hiLatn } from './hi-Latn';
import { bn } from './bn';
import { ta } from './ta';
import { te } from './te';
import { mr } from './mr';
import { gu } from './gu';
import { pa } from './pa';
import { ur } from './ur';
import { kn } from './kn';
import { ml } from './ml';
import { or } from './or';
import { asCatalog } from './as';
import { es } from './es';
import { fr } from './fr';
import { de } from './de';
import { pt } from './pt';
import { ar } from './ar';
import { zh } from './zh';
import { ja } from './ja';
import { ko } from './ko';

export type { TranslationCatalog, TranslationKey };

export const TRANSLATION_CATALOGS: Record<LocaleCode, TranslationCatalog> = {
  en,
  hi,
  'hi-Latn': hiLatn,
  bn,
  ta,
  te,
  mr,
  gu,
  pa,
  ur,
  kn,
  ml,
  or,
  as: asCatalog,
  es,
  fr,
  de,
  pt,
  ar,
  zh,
  ja,
  ko,
};
