import { ReadingLanguageSelect } from './ReadingLanguageSelect';
import React from 'react';
import { Globe2, Mic, Moon, RefreshCw, Search, Sun } from 'lucide-react';
import type { LocaleCode, ProviderCapabilities, RegionMode } from '@shared/types';
import { useI18n } from '../../i18n/I18nProvider';
import { LanguageStatePill } from '../../i18n/LanguageStatePill';

interface NewsHeaderProps {
  searchQuery: string;
  onSearchChange: (q: string) => void;
  theme: 'dark' | 'light';
  onToggleTheme: () => void;
  regionMode: RegionMode;
  onChangeRegionMode: (mode: RegionMode) => void;
  onReadingLanguageChange: (code: LocaleCode) => void;
  onInterfaceLanguageChange: (code: LocaleCode) => void;
  onOpenVoiceAgent: () => void;
  onRefresh?: () => void;
  capabilities: ProviderCapabilities | null;
}

export const NewsHeader: React.FC<NewsHeaderProps> = ({
  searchQuery,
  onSearchChange,
  theme,
  onToggleTheme,
  regionMode,
  onChangeRegionMode,
  onReadingLanguageChange,
  onInterfaceLanguageChange,
  onOpenVoiceAgent,
  onRefresh,
  capabilities,
}) => {
  const { allLocales, languageState, t } = useI18n();

  return (
    <header className="sticky top-0 z-30 border-b border-[var(--border-subtle)] bg-[var(--bg-surface)]/90 px-4 py-3 backdrop-blur-md sm:px-6">
      <div className="mx-auto flex max-w-6xl flex-col gap-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 lg:hidden">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-[var(--accent)] to-[var(--accent-violet)] text-white">
              <Mic className="h-4 w-4" />
            </div>
            <span className="font-editorial text-lg font-bold">{t('appName')}</span>
          </div>

          <div className="relative min-w-[200px] flex-1">
            <Search className="pointer-events-none absolute top-1/2 start-3 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder={t('searchPlaceholder')}
              aria-label={t('searchPlaceholder')}
              className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] py-2 ps-9 pe-3 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent)] focus:outline-none"
            />
          </div>

          <div className="flex items-center gap-2">
            <div
              role="group"
              aria-label="Region Edition"
              className="inline-flex rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-0.5 text-xs"
            >
              {(
                [
                  ['india', 'IN • India'],
                  ['global', 'Global'],
                ] as const
              ).map(([mode, label]) => (
                <button
                  key={mode}
                  type="button"
                  data-testid={`region-toggle-${mode}`}
                  onClick={() => onChangeRegionMode(mode)}
                  className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold transition ${
                    regionMode === mode
                      ? 'bg-[var(--accent)] text-white'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            <label className="relative inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2.5 py-1.5 text-xs">
              <Globe2 className="h-3.5 w-3.5 text-[var(--accent)]" />
              <select
                aria-label={t('profileInterfaceLang')}
                data-testid="header-language-select"
                value={languageState.interfaceLanguage}
                onChange={(e) => onInterfaceLanguageChange(e.target.value as LocaleCode)}
                className="max-w-[110px] bg-transparent font-medium text-[var(--text-primary)] focus:outline-none"
              >
                {allLocales.map((loc) => (
                  <option key={loc.code} value={loc.code} className="bg-[var(--bg-surface)] text-[var(--text-primary)]">
                    {loc.nativeName} ({loc.code})
                  </option>
                ))}
              </select>
            </label>

            {onRefresh && (
              <button
                type="button"
                onClick={onRefresh}
                aria-label={t('actionRefresh')}
                className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-2 text-[var(--text-secondary)] transition hover:text-[var(--text-primary)]"
              >
                <RefreshCw className="h-4 w-4" />
              </button>
            )}

            <button
              type="button"
              onClick={onToggleTheme}
              data-testid="theme-toggle"
              aria-label={t('profileTheme')}
              className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-2 text-[var(--text-secondary)] transition hover:text-[var(--text-primary)]"
            >
              {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>

            <button
              type="button"
              onClick={onOpenVoiceAgent}
              data-testid="header-voice-btn"
              className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--accent)] px-3 py-2 text-xs font-semibold text-white transition hover:opacity-95"
            >
              <Mic className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">{t('actionAskAI')}</span>
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2">
          <LanguageStatePill />
          <ReadingLanguageSelect onChange={onReadingLanguageChange} />
          {capabilities && (
            <div className="flex flex-wrap items-center gap-2 text-[11px] text-[var(--text-secondary)]">
              <span
                className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 font-medium ${
                  capabilities.news.configured
                    ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
                    : 'bg-amber-500/15 text-amber-600 dark:text-amber-400'
                }`}
              >
                <span className="h-1.5 w-1.5 rounded-full bg-current" />
                {capabilities.news.active === 'wire'
                  ? regionMode === 'india'
                    ? 'Live Wire • India First (IST)'
                    : 'Live Wire • Global'
                  : capabilities.news.configured
                    ? `Live: ${capabilities.news.active}`
                    : t('feedDemoBannerTitle')}
              </span>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
