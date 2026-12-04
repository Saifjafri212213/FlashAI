import { Languages } from 'lucide-react';
import type { LocaleCode } from '@shared/types';
import { useI18n } from '../../i18n/I18nProvider';

export function ReadingLanguageSelect({ onChange }: { onChange: (code: LocaleCode) => void }) {
  const { allLocales, languageState, t } = useI18n();
  return (
    <label className="inline-flex max-w-full items-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2.5 py-1.5 text-xs">
      <Languages className="h-4 w-4 shrink-0 text-[var(--accent)]" aria-hidden="true" />
      <span className="font-medium">{t('profileTranslationLang')}</span>
      <select aria-label={t('profileTranslationLang')} value={languageState.requestedTranslationLanguage}
        onChange={event => onChange(event.target.value as LocaleCode)}
        className="min-w-0 max-w-[150px] bg-transparent font-medium text-[var(--text-primary)]">
        {allLocales.map(locale => (
          <option key={locale.code} value={locale.code} className="bg-[var(--bg-surface)]">
            {locale.nativeName} ({locale.code})
          </option>
        ))}
      </select>
    </label>
  );
}
