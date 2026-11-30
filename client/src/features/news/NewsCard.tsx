import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  AlertTriangle,
  Bookmark,
  ChevronDown,
  ExternalLink,
  Languages,
  Layers,
  Mic,
  Share2,
  Sparkles,
  Volume2,
  VolumeX,
} from 'lucide-react';
import type { NewsStory, StoryTranslationPayload } from '@shared/types';
import { useI18n } from '../../i18n/I18nProvider';
import { translateStory } from '../../shared/api';

export type NewsCardVariant = 'hero' | 'feature' | 'compact' | 'horizontal';

interface NewsCardProps {
  story: NewsStory;
  variant?: NewsCardVariant;
  isBookmarked: boolean;
  isSpeaking: boolean;
  simplifiedMode?: boolean;
  onListen: (story: NewsStory, mode?: 'summary' | 'overview') => Promise<StoryTranslationPayload | null>;
  onStopListen: () => void;
  onToggleBookmark: (story: NewsStory) => void;
  onShare: (story: NewsStory) => void;
  onAskAI: (story: NewsStory) => void;
  onOpenDetail: (story: NewsStory, initialTab?: 'overview' | 'radar' | 'dna' | 'ripple') => void;
}

export const NewsCard: React.FC<NewsCardProps> = ({
  story,
  variant = 'horizontal',
  isBookmarked,
  isSpeaking,
  simplifiedMode = false,
  onListen,
  onStopListen,
  onToggleBookmark,
  onShare,
  onAskAI,
  onOpenDetail,
}) => {
  const { languageState, t, formatDate, formatNumber } = useI18n();
  const [translated, setTranslated] = useState<StoryTranslationPayload | null>(null);
  const [showOriginal, setShowOriginal] = useState(true);
  const [translating, setTranslating] = useState(false);
  const [translationError, setTranslationError] = useState<string | null>(null);
  const [showImportanceWhy, setShowImportanceWhy] = useState(false);
  const [imgFailed, setImgFailed] = useState(false);

  const targetLang = languageState.requestedTranslationLanguage;

  useEffect(() => {
    let current = true;
    setTranslated(null);
    setShowOriginal(true);
    setTranslationError(null);
    setImgFailed(false);
    setTranslating(false);
    if (targetLang !== story.originalLanguage) {
      setTranslating(true);
      void translateStory(story, targetLang).then((res) => {
        if (!current) return;
        setTranslated(res.translation);
        setShowOriginal(false);
      }).catch(() => {
        if (current) setTranslationError(t('translationFailedNotice'));
      }).finally(() => { if (current) setTranslating(false); });
    }
    return () => { current = false; };
  }, [story.id, story.originalLanguage, targetLang, t]);

  const handleTranslateToggle = async (simulateError = false) => {
    if (translated && !showOriginal && !simulateError) {
      setShowOriginal(true);
      return;
    }
    if (translated && showOriginal && !simulateError) {
      setShowOriginal(false);
      return;
    }
    setTranslating(true);
    setTranslationError(null);
    try {
      const res = await translateStory(story, targetLang, simulateError);
      setTranslated(res.translation);
      setShowOriginal(false);
    } catch {
      setTranslationError(t('translationFailedNotice'));
      setShowOriginal(true);
    } finally {
      setTranslating(false);
    }
  };

  const activeHeadline = !showOriginal && translated ? translated.headline : story.headline;
  const activeSummary = !showOriginal && translated ? translated.summary : story.summary;
  const cleanPublisher = story.publisher.replace(/\s*\(Demo Newsroom\)/i, '');
  const imgSrc = imgFailed ? '/covers/world-diplomacy.webp' : story.imageUrl;

  const renderBadges = () => (
    <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] text-[var(--text-muted)]">
      <span className="font-semibold text-[var(--accent)]">{t(`cat${story.category}`)}</span>
      <span>•</span>
      <span className="font-medium text-[var(--text-secondary)]">{cleanPublisher}</span>
      <span>•</span>
      <span>{formatDate(story.publishedAt)}</span>
      <button
        type="button"
        onClick={() => onOpenDetail(story, 'radar')}
        data-testid={`open-radar-${story.id}`}
        className="inline-flex items-center gap-1 rounded-full bg-[var(--bg-elevated)] px-2 py-0.5 text-[10px] font-semibold text-[var(--text-secondary)] transition hover:text-[var(--accent)]"
      >
        <Layers className="h-3 w-3" />
        <span>
          {formatNumber(story.mergedSourceCount)} {t('feedMergedSources')}
        </span>
      </button>
      <button
        type="button"
        onClick={() => setShowImportanceWhy((v) => !v)}
        className="inline-flex items-center gap-0.5 rounded-full bg-[var(--accent-soft)] px-2 py-0.5 text-[10px] font-bold text-[var(--accent)]"
      >
        <Sparkles className="h-3 w-3" />
        <span>{formatNumber(story.importance.score)}</span>
        <ChevronDown className="h-2.5 w-2.5" />
      </button>
      {translating && <span role="status">{targetLang === 'hi' ? 'अनुवाद हो रहा है…' : 'Translating…'}</span>}
      {story.isDemoData ? (
        <span className="rounded-full bg-amber-500/15 px-2 py-0.5 text-[10px] font-semibold text-amber-600 dark:text-amber-300">
          {t('badgeDemoData')}
        </span>
      ) : (
        <span className="rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] font-semibold text-emerald-600 dark:text-emerald-300">
          {languageState.interfaceLanguage === 'hi' ? 'लाइव समाचार' : 'Live Wire'}
        </span>
      )}
      {!showOriginal && translated?.isAiTranslated && (
        <span
          data-testid={`ai-translated-badge-${story.id}`}
          className="rounded-full bg-[var(--accent-soft)] px-2 py-0.5 text-[10px] font-semibold text-[var(--accent)]"
        >
          {t('badgeAiTranslated')}
        </span>
      )}
    </div>
  );

  const handleListenClick = async () => {
    if (isSpeaking) { onStopListen(); return; }
    const result = await onListen(story, 'overview');
    if (result) { setTranslated(result); setShowOriginal(false); }
  };

  const renderActions = (compactActions = false) => (
    <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-subtle)] pt-2.5">
      <div className="flex flex-wrap items-center gap-1.5">
        <button
          type="button"
          data-testid={`listen-btn-${story.id}`}
          onClick={handleListenClick}
          className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-semibold transition ${isSpeaking
            ? 'bg-[var(--accent)] text-white'
            : 'bg-[var(--bg-elevated)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
        >
          {isSpeaking ? <VolumeX className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
          <span>{isSpeaking ? t('actionStopListening') : t('actionListen')}</span>
        </button>

        <button
          type="button"
          data-testid={`save-btn-${story.id}`}
          onClick={() => onToggleBookmark(story)}
          aria-pressed={isBookmarked}
          className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-semibold transition ${isBookmarked
            ? 'bg-[var(--accent-soft)] text-[var(--accent)]'
            : 'bg-[var(--bg-elevated)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
        >
          <Bookmark className="h-3.5 w-3.5" />
          {!compactActions && <span>{isBookmarked ? t('actionSaved') : t('actionSave')}</span>}
        </button>

        <button
          type="button"
          onClick={() => onShare(story)}
          aria-label={t('actionShare')}
          className="inline-flex items-center gap-1 rounded-lg bg-[var(--bg-elevated)] px-2 py-1 text-xs font-semibold text-[var(--text-secondary)] transition hover:text-[var(--text-primary)]"
        >
          <Share2 className="h-3.5 w-3.5" />
        </button>

        <button
          type="button"
          data-testid={`translate-btn-${story.id}`}
          disabled={translating}
          onClick={() => handleTranslateToggle(false)}
          className="inline-flex items-center gap-1 rounded-lg bg-[var(--bg-elevated)] px-2.5 py-1 text-xs font-semibold text-[var(--text-secondary)] transition hover:text-[var(--text-primary)] disabled:opacity-60"
        >
          <Languages className="h-3.5 w-3.5" />
          <span>{showOriginal ? t('actionTranslate') : t('actionViewOriginal')}</span>
        </button>

        <button
          type="button"
          data-testid={`ask-ai-${story.id}`}
          onClick={() => onAskAI(story)}
          className="inline-flex items-center gap-1 rounded-lg bg-[var(--accent)] px-2.5 py-1 text-xs font-semibold text-white transition hover:opacity-95"
        >
          <Mic className="h-3.5 w-3.5" />
          <span>{t('actionAskAI')}</span>
        </button>
      </div>

      <a
        href={story.url}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--text-secondary)] hover:text-[var(--accent)]"
      >
        <span>{t('actionOpenSource')}</span>
        <ExternalLink className="h-3 w-3" />
      </a>
    </div>
  );

  // 1. HERO LEAD CARD (Al Jazeera-inspired lead story with image + bold anchored headline banner + timeline updates)
  if (variant === 'hero') {
    return (
      <motion.article
        layout
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        data-testid={`news-card-${story.id}`}
        className="group flex flex-col overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-sm"
      >
        {!simplifiedMode && (
          <div
            onClick={() => onOpenDetail(story, 'overview')}
            className="relative aspect-[4/3] w-full cursor-pointer overflow-hidden bg-[var(--bg-elevated)]"
          >
            <img
              src={imgSrc}
              alt={activeHeadline}
              decoding="async"
              fetchPriority="high"
              onError={() => setImgFailed(true)}
              className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]"
            />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/75 via-black/10 to-transparent" />
            <div className="absolute inset-x-3 bottom-3 rounded-xl bg-[#1D4ED8]/92 px-3.5 py-2.5 text-white shadow-lg backdrop-blur-sm">
              <div className="mb-0.5 flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-sky-200">
                <span>● LEAD STORY</span>
                <span>•</span>
                <span>{t(`cat${story.category}`)}</span>
              </div>
              <h2 className="font-editorial text-base font-bold leading-snug sm:text-[18px]">
                {activeHeadline}
              </h2>
            </div>
          </div>
        )}

        <div className="p-4 sm:p-5">
          {simplifiedMode && (
            <h2
              onClick={() => onOpenDetail(story, 'overview')}
              className="font-editorial mb-2 cursor-pointer text-xl font-bold leading-snug text-[var(--text-primary)]"
            >
              {activeHeadline}
            </h2>
          )}
          {renderBadges()}

          {showImportanceWhy && (
            <div className="mt-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-2.5 text-xs text-[var(--text-secondary)]">
              <ul className="list-disc space-y-0.5 ps-4">
                {story.importance.criteria.map((c) => (
                  <li key={c}>{c}</li>
                ))}
              </ul>
            </div>
          )}

          <p className="mt-2.5 text-sm leading-relaxed text-[var(--text-secondary)]">{activeSummary}</p>

          {translationError && (
            <div
              role="status"
              className="mt-2.5 flex items-start gap-2 rounded-lg border border-amber-500/40 bg-amber-500/10 px-3 py-2 text-xs text-amber-600 dark:text-amber-300"
            >
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{translationError}</span>
            </div>
          )}

          {/* Developing Timeline Updates (Al Jazeera live-bullet feel) */}
          {story.timeline.length > 0 && (
            <ul className="mt-3 space-y-1.5 border-t border-[var(--border-subtle)] pt-3 text-xs">
              {story.timeline.slice(-2).map((tl) => (
                <li
                  key={tl.id}
                  onClick={() => onOpenDetail(story, 'dna')}
                  className="flex cursor-pointer items-start gap-2 text-[var(--text-secondary)] hover:text-[var(--accent)]"
                >
                  <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full border-2 border-[var(--accent)]" />
                  <span>
                    <strong className="text-[var(--text-primary)]">{tl.phase}:</strong> {tl.title}
                  </span>
                </li>
              ))}
            </ul>
          )}

          {renderActions(false)}
        </div>
      </motion.article>
    );
  }

  // 2. SECONDARY FEATURE CARD (Center top feature with full-width photo above headline & summary)
  if (variant === 'feature') {
    return (
      <motion.article
        layout
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        data-testid={`news-card-${story.id}`}
        className="group flex flex-col overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-sm"
      >
        {!simplifiedMode && (
          <div
            onClick={() => onOpenDetail(story, 'overview')}
            className="aspect-[16/9] w-full cursor-pointer overflow-hidden bg-[var(--bg-elevated)]"
          >
            <img
              src={imgSrc}
              alt={activeHeadline}
              decoding="async"
              onError={() => setImgFailed(true)}
              className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.02]"
            />
          </div>
        )}
        <div className="flex flex-1 flex-col justify-between p-4">
          <div>
            <h2
              onClick={() => onOpenDetail(story, 'overview')}
              className="font-editorial cursor-pointer text-lg font-bold leading-snug text-[var(--text-primary)] hover:text-[var(--accent)]"
            >
              {activeHeadline}
            </h2>
            <div className="mt-1.5">{renderBadges()}</div>
            <p className="mt-2 text-xs leading-relaxed text-[var(--text-secondary)] sm:text-sm">
              {activeSummary}
            </p>
            {translationError && (
              <div className="mt-2 flex items-center gap-1.5 text-xs text-amber-500">
                <AlertTriangle className="h-3.5 w-3.5" />
                <span>{translationError}</span>
              </div>
            )}
          </div>
          {renderActions(true)}
        </div>
      </motion.article>
    );
  }

  // 3. COMPACT EDITORIAL CARD (Headline + byline left & thumbnail right, full-width 40-80w summary + actions below)
  if (variant === 'compact') {
    return (
      <motion.article
        layout
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        data-testid={`news-card-${story.id}`}
        className="group flex flex-col rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3.5 shadow-sm"
      >
        <div className="flex items-start gap-3">
          <div className="min-w-0 flex-1">
            <h2
              onClick={() => onOpenDetail(story, 'overview')}
              className="font-editorial cursor-pointer text-sm font-bold leading-snug text-[var(--text-primary)] hover:text-[var(--accent)] sm:text-[15px]"
            >
              {activeHeadline}
            </h2>
            <div className="mt-1">{renderBadges()}</div>
          </div>
          {!simplifiedMode && (
            <div
              onClick={() => onOpenDetail(story, 'overview')}
              className="h-18 w-24 shrink-0 cursor-pointer overflow-hidden rounded-lg bg-[var(--bg-elevated)]"
            >
              <img
                src={imgSrc}
                alt={activeHeadline}
                decoding="async"
                onError={() => setImgFailed(true)}
                className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.03]"
              />
            </div>
          )}
        </div>
        <p className="mt-2 text-xs leading-relaxed text-[var(--text-secondary)]">{activeSummary}</p>
        {translationError && (
          <div className="mt-2 flex items-center gap-1.5 text-xs text-amber-500">
            <AlertTriangle className="h-3.5 w-3.5" />
            <span>{translationError}</span>
          </div>
        )}
        {renderActions(true)}
      </motion.article>
    );
  }

  // 4. STANDARD HORIZONTAL SPLIT CARD (Image Left + Story Right for full feed stream & Swipe Deck)
  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      data-testid={`news-card-${story.id}`}
      className="group flex flex-col gap-4 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3.5 shadow-sm transition hover:border-[var(--border-strong)] sm:flex-row sm:gap-5 sm:p-4"
    >
      {!simplifiedMode && (
        <div
          onClick={() => onOpenDetail(story, 'overview')}
          className="relative aspect-[16/10] w-full shrink-0 cursor-pointer overflow-hidden rounded-xl bg-[var(--bg-elevated)] sm:aspect-auto sm:h-[225px] sm:w-[290px] md:w-[330px]"
        >
          <img
            src={imgSrc}
            alt={activeHeadline}
            loading="lazy"
            decoding="async"
            onError={() => setImgFailed(true)}
            className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.02]"
          />
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col justify-between">
        <div>
          <h2
            onClick={() => onOpenDetail(story, 'overview')}
            className="font-editorial cursor-pointer text-[19px] font-bold leading-[1.3] text-[var(--text-primary)] transition hover:text-[var(--accent)] sm:text-[21px]"
          >
            {activeHeadline}
          </h2>

          <div className="mt-1.5">{renderBadges()}</div>

          {showImportanceWhy && (
            <div className="mt-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-2.5 text-xs text-[var(--text-secondary)]">
              <ul className="list-disc space-y-0.5 ps-4">
                {story.importance.criteria.map((c) => (
                  <li key={c}>{c}</li>
                ))}
              </ul>
            </div>
          )}

          <p className="mt-2.5 text-[14px] leading-[1.6] text-[var(--text-secondary)]">{activeSummary}</p>

          {translationError && (
            <div
              role="status"
              className="mt-2.5 flex items-start gap-2 rounded-lg border border-amber-500/40 bg-amber-500/10 px-3 py-2 text-xs text-amber-600 dark:text-amber-300"
            >
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{translationError}</span>
            </div>
          )}
        </div>

        {renderActions(false)}
      </div>
    </motion.article>
  );
};
