import React from 'react';
import { getLocaleDefinition } from '@shared/locales';
import { useI18n } from './I18nProvider';

export const LanguageStatePill: React.FC<{ compact?: boolean }> = ({ compact = false }) => {
  const { languageState, t } = useI18n();

  const items = [
    { label: t('langStateInterface'), code: languageState.interfaceLanguage },
    { label: t('langStateArticle'), code: languageState.articleLanguage },
    { label: t('langStateTranslation'), code: languageState.requestedTranslationLanguage },
    { label: t('langStateConversation'), code: languageState.conversationLanguage },
  ];

  return (
    <div
      className="flex flex-wrap items-center gap-1.5"
      data-testid="language-state-pill"
      aria-label="Language context tracker"
    >
      {items.map((item) => {
        const def = getLocaleDefinition(item.code);
        return (
          <span
            key={item.label}
            className="inline-flex items-center gap-1 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2.5 py-0.5 text-[11px] font-medium text-[var(--text-secondary)]"
          >
            {!compact && <span className="opacity-75">{item.label}:</span>}
            <span className="font-semibold text-[var(--text-primary)]">{def.nativeName}</span>
          </span>
        );
      })}
    </div>
  );
};
