import { ApiPerformance } from './ApiPerformance';
import React from 'react';
import {
  NEWS_CATEGORIES,
  type LocaleCode,
  type NewsCategory,
  type ProviderCapabilities,
  type UserPreferences,
} from '@shared/types';
import { useI18n } from '../../i18n/I18nProvider';
import { useVoice } from '../voice/VoiceContext';

interface ProfileViewProps {
  preferences: UserPreferences;
  capabilities: ProviderCapabilities | null;
  onUpdatePreferences: (patch: Partial<UserPreferences>) => Promise<void>;
}

export const ProfileView: React.FC<ProfileViewProps> = ({
  preferences,
  onUpdatePreferences,
}) => {
  const {
    allLocales,
    languageState,
    setInterfaceLanguage,
    setRequestedTranslationLanguage,
    setConversationLanguage,
    t,
  } = useI18n();

  // Check if the current conversation language has a matching TTS voice installed
  let hasMatchingVoice = true;
  try {
    const voice = useVoice();
    hasMatchingVoice = voice.hasMatchingVoice;
  } catch {
    // VoiceProvider may not be an ancestor in some layouts; skip the warning
  }

  const toggleInterest = (cat: NewsCategory) => {
    const next = preferences.interests.includes(cat)
      ? preferences.interests.length > 1
        ? preferences.interests.filter((c) => c !== cat)
        : preferences.interests
      : [...preferences.interests, cat];
    void onUpdatePreferences({ interests: next });
  };

  return (
    <section className="mx-auto w-full max-w-6xl space-y-6 px-4 py-5 sm:px-6" data-testid="profile-view">
      <h1 className="font-editorial text-2xl font-bold">{t('profileTitle')}</h1>

      <ApiPerformance />
      <div className="grid gap-5 lg:grid-cols-2">
        {/* Independent Language Controls */}
        <div className="space-y-4 rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-[var(--text-secondary)]">
              {t('profileInterfaceLang')}
            </label>
            <select
              data-testid="profile-interface-lang"
              value={languageState.interfaceLanguage}
              onChange={(e) => {
                const code = e.target.value as LocaleCode;
                setInterfaceLanguage(code);
                setRequestedTranslationLanguage(code);
                void onUpdatePreferences({ interfaceLanguage: code, preferredTranslationLanguage: code });
              }}
              className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2 text-sm font-medium"
            >
              {allLocales.map((l) => (
                <option key={l.code} value={l.code} className="bg-[var(--bg-surface)]">
                  {l.nativeName} — {l.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-[var(--text-secondary)]">
              {t('profileTranslationLang')}
            </label>
            <select
              value={languageState.requestedTranslationLanguage}
              onChange={(e) => {
                const code = e.target.value as LocaleCode;
                setRequestedTranslationLanguage(code);
                void onUpdatePreferences({ preferredTranslationLanguage: code });
              }}
              className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2 text-sm font-medium"
            >
              {allLocales.map((l) => (
                <option key={l.code} value={l.code} className="bg-[var(--bg-surface)]">
                  {l.nativeName} — {l.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-[var(--text-secondary)]">
              {t('profileConversationLang')}
            </label>
            <select
              value={languageState.conversationLanguage}
              onChange={(e) => {
                const code = e.target.value as LocaleCode;
                setConversationLanguage(code);
                void onUpdatePreferences({ preferredConversationLanguage: code });
              }}
              className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2 text-sm font-medium"
            >
              {allLocales.map((l) => (
                <option key={l.code} value={l.code} className="bg-[var(--bg-surface)]">
                  {l.nativeName} — {l.name}
                </option>
              ))}
            </select>
            {!hasMatchingVoice && (
              <div
                role="status"
                className="mt-2 flex items-start gap-2 rounded-xl border border-amber-500/40 bg-amber-500/10 px-3 py-2 text-[11px] text-amber-600 dark:text-amber-300"
              >
                <span className="shrink-0 mt-px">⚠️</span>
                <span>
                  No TTS voice installed for this language. Speech may fall back to English.
                  On macOS, install a voice via <strong>System Settings → Accessibility → Spoken Content → System Voice</strong>.
                </span>
              </div>
            )}
          </div>

          <div>
            <span className="mb-2 block text-xs font-semibold text-[var(--text-secondary)]">
              {t('profileTheme')}
            </span>
            <div className="flex gap-2">
              {(['dark', 'light'] as const).map((th) => (
                <button
                  key={th}
                  type="button"
                  onClick={() => void onUpdatePreferences({ theme: th })}
                  className={`flex-1 rounded-xl border py-2 text-xs font-semibold ${
                    preferences.theme === th
                      ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-secondary)]'
                  }`}
                >
                  {th === 'dark' ? t('profileThemeDark') : t('profileThemeLight')}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Accessibility and interests */}
        <div className="space-y-4 rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
          <div>
            <h2 className="mb-2 text-xs font-bold uppercase tracking-wider text-[var(--text-secondary)]">
              {t('profileAccessibility')}
            </h2>
            <div className="space-y-2 text-xs">
              <label className="flex items-center justify-between rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3.5 py-2.5">
                <span>{t('profileHighContrast')}</span>
                <input
                  type="checkbox"
                  checked={preferences.highContrast}
                  onChange={(e) => void onUpdatePreferences({ highContrast: e.target.checked })}
                />
              </label>
              <label className="flex items-center justify-between rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3.5 py-2.5">
                <span>{t('profileLargeText')}</span>
                <input
                  type="checkbox"
                  checked={preferences.fontScale === 'large'}
                  onChange={(e) =>
                    void onUpdatePreferences({ fontScale: e.target.checked ? 'large' : 'normal' })
                  }
                />
              </label>
              <label className="flex items-center justify-between rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3.5 py-2.5">
                <span>{t('profileSimplified')}</span>
                <input
                  type="checkbox"
                  checked={preferences.simplifiedMode}
                  onChange={(e) => void onUpdatePreferences({ simplifiedMode: e.target.checked })}
                />
              </label>
            </div>
          </div>

          <div>
            <h2 className="mb-2 text-xs font-bold uppercase tracking-wider text-[var(--text-secondary)]">
              {t('onboardingInterestsLabel')}
            </h2>
            <div className="flex flex-wrap gap-1.5">
              {NEWS_CATEGORIES.map((cat) => {
                const active = preferences.interests.includes(cat);
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => toggleInterest(cat)}
                    className={`rounded-full border px-3 py-1 text-xs font-medium ${
                      active
                        ? 'border-[var(--accent)] bg-[var(--accent)] text-white'
                        : 'border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-secondary)]'
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>
          </div>


        </div>
      </div>

    </section>
  );
};
