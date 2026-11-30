import { LOCALE_REGISTRY } from '../../../shared/locales.ts';
import { en } from '../../../client/src/i18n/catalogs/en.ts';
import { TRANSLATION_CATALOGS } from '../../../client/src/i18n/catalogs/index.ts';

const expectedKeys = Object.keys(en);
let hasError = false;

for (const locale of LOCALE_REGISTRY) {
  const catalog = TRANSLATION_CATALOGS[locale.code];
  if (!catalog) {
    console.error(`[i18n-check] Missing catalog for locale: ${locale.code} (${locale.name})`);
    hasError = true;
    continue;
  }

  const missingKeys = expectedKeys.filter((key) => {
    const val = catalog[key as keyof typeof catalog];
    return typeof val !== 'string' || val.trim().length === 0;
  });

  if (missingKeys.length > 0) {
    console.error(`[i18n-check] Locale "${locale.code}" is missing keys: ${missingKeys.join(', ')}`);
    hasError = true;
  }
}

const extraCatalogs = Object.keys(TRANSLATION_CATALOGS).filter(
  (code) => !LOCALE_REGISTRY.some((l) => l.code === code)
);

if (extraCatalogs.length > 0) {
  console.error(`[i18n-check] Unregistered catalogs found: ${extraCatalogs.join(', ')}`);
  hasError = true;
}

if (hasError) {
  process.exit(1);
}

console.log(
  `[i18n-check] Verified ${LOCALE_REGISTRY.length} locales x ${expectedKeys.length} keys = ${
    LOCALE_REGISTRY.length * expectedKeys.length
  } catalog entries with 0 missing keys.`
);
