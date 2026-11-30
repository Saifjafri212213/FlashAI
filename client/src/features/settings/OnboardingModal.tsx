import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { Check, Globe2, Sparkles } from 'lucide-react';
import {
  NEWS_CATEGORIES,
  type LocaleCode,
  type NewsCategory,
  type RegionMode,
  type UserPreferences,
} from '@shared/types';
import { getLocaleDefinition } from '@shared/locales';
import { useI18n } from '../../i18n/I18nProvider';

interface OnboardingModalProps {
  open: boolean;
  preferences: UserPreferences;
  onComplete: (patch: Partial<UserPreferences>) => Promise<void>;
}

export const OnboardingModal: React.FC<OnboardingModalProps> = ({ open, preferences, onComplete }) => {
  const { allLocales, suggestedLocale, t, setInterfaceLanguage, setRequestedTranslationLanguage, setConversationLanguage } =
    useI18n();
  const [selectedLang, setSelectedLang] = useState<LocaleCode>(
    preferences.interfaceLanguage || suggestedLocale || 'en'
  );
  const [regionMode, setRegionMode] = useState<RegionMode>(preferences.regionMode || 'india');
  const [interests, setInterests] = useState<NewsCategory[]>(
    preferences.interests.length > 0 ? preferences.interests : ['Technology', 'India', 'Science']
  );
  const [duration, setDuration] = useState<1 | 3 | 5>(preferences.briefingDurationMinutes || 3);
  const [level, setLevel] = useState<'beginner' | 'advanced'>(preferences.explanationLevel || 'beginner');
  const [langSearch, setLangSearch] = useState('');
  const [saving, setSaving] = useState(false);

  const filteredLocales = useMemo(() => {
    const q = langSearch.trim().toLowerCase();
    if (!q) return allLocales;
    return allLocales.filter(
      (l) =>
        l.name.toLowerCase().includes(q) ||
        l.nativeName.toLowerCase().includes(q) ||
        l.code.toLowerCase().includes(q)
    );
  }, [allLocales, langSearch]);

  if (!open) return null;

  const suggestedDef = getLocaleDefinition(suggestedLocale);

  const handleChooseLanguage = (code: LocaleCode) => {
    setSelectedLang(code);
    setInterfaceLanguage(code);
    setRequestedTranslationLanguage(code);
    setConversationLanguage(code);
  };

  const toggleInterest = (cat: NewsCategory) => {
    setInterests((prev) =>
      prev.includes(cat) ? (prev.length > 1 ? prev.filter((c) => c !== cat) : prev) : [...prev, cat]
    );
  };

  const handleFinish = async () => {
    setSaving(true);
    try {
      await onComplete({
        onboardingCompleted: true,
        regionMode,
        interfaceLanguage: selectedLang,
        preferredTranslationLanguage: selectedLang,
        preferredConversationLanguage: selectedLang,
        interests,
        briefingDurationMinutes: duration,
        explanationLevel: level,
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-labelledby="onboarding-title"
      data-testid="onboarding-modal"
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-[var(--border-strong)] bg-[var(--bg-surface)] p-5 shadow-2xl sm:p-7"
      >
        <div className="mb-5 flex items-start justify-between gap-4">
          <div>
            <div className="mb-2 inline-flex items-center gap-2 rounded-full bg-[var(--accent-soft)] px-3 py-1 text-xs font-semibold text-[var(--accent)]">
              <Sparkles className="h-3.5 w-3.5" />
              <span>{t('appName')}</span>
            </div>
            <h1 id="onboarding-title" className="font-editorial text-2xl font-bold text-[var(--text-primary)] sm:text-3xl">
              {t('onboardingTitle')}
            </h1>
            <p className="mt-1 text-sm text-[var(--text-secondary)]">{t('onboardingSubtitle')}</p>
          </div>
        </div>

        <div className="mb-4 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-4 py-3">
          <div className="flex items-center gap-2 text-xs text-[var(--text-secondary)]">
            <Globe2 className="h-4 w-4 text-[var(--accent)]" />
            <span>{t('onboardingSuggested')}:</span>
            <strong className="text-[var(--text-primary)]">
              {suggestedDef.nativeName} ({suggestedDef.name})
            </strong>
          </div>
          <button
            type="button"
            onClick={() => handleChooseLanguage(suggestedLocale)}
            className="rounded-full bg-[var(--accent-soft)] px-3 py-1 text-xs font-semibold text-[var(--accent)] hover:opacity-90"
          >
            {suggestedDef.nativeName}
          </button>
        </div>

        <div className="mb-4">
          <input
            type="search"
            value={langSearch}
            onChange={(e) => setLangSearch(e.target.value)}
            placeholder="Filter 22 supported languages (Hindi, Hinglish, Arabic, Tamil...)"
            aria-label="Filter languages"
            className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3.5 py-2 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent)] focus:outline-none"
          />
        </div>

        <div className="mb-6 grid max-h-48 grid-cols-2 gap-2 overflow-y-auto pe-1 sm:grid-cols-3">
          {filteredLocales.map((loc) => {
            const active = selectedLang === loc.code;
            return (
              <button
                key={loc.code}
                type="button"
                data-testid={`onboarding-lang-${loc.code}`}
                onClick={() => handleChooseLanguage(loc.code)}
                className={`flex items-center justify-between rounded-xl border px-3 py-2 text-start text-sm transition ${
                  active
                    ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--text-primary)]'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-secondary)] hover:border-[var(--border-strong)]'
                }`}
              >
                <div className="min-w-0">
                  <div className="truncate font-semibold text-[var(--text-primary)]">{loc.nativeName}</div>
                  <div className="truncate text-[11px] opacity-80">
                    {loc.name} {loc.dir === 'rtl' ? '• RTL' : ''}
                  </div>
                </div>
                {active && <Check className="h-4 w-4 shrink-0 text-[var(--accent)]" />}
              </button>
            );
          })}
        </div>

        <div className="mb-5">
          <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
            News Edition Priority
          </p>
          <div className="flex gap-2">
            {(
              [
                ['india', 'India First (IST • National, Tech, Business & Regional)'],
                ['global', 'Global World Edition'],
              ] as const
            ).map(([mode, label]) => (
              <button
                key={mode}
                type="button"
                onClick={() => setRegionMode(mode)}
                className={`flex-1 rounded-xl border px-3 py-2 text-xs font-semibold transition ${
                  regionMode === mode
                    ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-secondary)]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="mb-5">
          <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
            {t('onboardingInterestsLabel')}
          </p>
          <div className="flex flex-wrap gap-2">
            {NEWS_CATEGORIES.map((cat) => {
              const active = interests.includes(cat);
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => toggleInterest(cat)}
                  className={`rounded-full border px-3 py-1 text-xs font-medium transition ${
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

        <div className="mb-6 grid gap-4 sm:grid-cols-2">
          <div>
            <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
              {t('onboardingBriefingLabel')}
            </p>
            <div className="flex gap-2">
              {([1, 3, 5] as const).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setDuration(m)}
                  className={`flex-1 rounded-xl border py-2 text-xs font-semibold transition ${
                    duration === m
                      ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-secondary)]'
                  }`}
                >
                  {m} {t('briefingDurationMin')}
                </button>
              ))}
            </div>
          </div>

          <div>
            <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
              {t('onboardingLevelLabel')}
            </p>
            <div className="flex gap-2">
              {(['beginner', 'advanced'] as const).map((lv) => (
                <button
                  key={lv}
                  type="button"
                  onClick={() => setLevel(lv)}
                  className={`flex-1 rounded-xl border px-2 py-2 text-xs font-semibold transition ${
                    level === lv
                      ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-secondary)]'
                  }`}
                >
                  {lv === 'beginner' ? t('onboardingBeginner') : t('onboardingAdvanced')}
                </button>
              ))}
            </div>
          </div>
        </div>

        <button
          type="button"
          data-testid="onboarding-continue"
          disabled={saving}
          onClick={handleFinish}
          className="w-full rounded-2xl bg-[var(--accent)] py-3 text-sm font-semibold text-white shadow-lg transition hover:opacity-95 disabled:opacity-60"
        >
          {t('onboardingContinue')}
        </button>
      </motion.div>
    </div>
  );
};
