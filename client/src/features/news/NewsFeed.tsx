import React, { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, LayoutGrid, Layers, Sparkles } from 'lucide-react';
import { NEWS_CATEGORIES, type NewsStory, type StoryTranslationPayload } from '@shared/types';
import { useI18n } from '../../i18n/I18nProvider';
import { NewsCard } from './NewsCard';
import { translateStory } from '../../shared/api';

export const LocalizedHeadline: React.FC<{ story: NewsStory }> = ({ story }) => {
  const { languageState } = useI18n();
  const language = languageState.requestedTranslationLanguage;
  const [headline, setHeadline] = useState(story.headline);
  useEffect(() => {
    let current = true;
    setHeadline(story.headline);
    if (language !== story.originalLanguage) {
      void translateStory(story, language).then((result) => {
        if (current) setHeadline(result.translation.headline);
      }).catch(() => {});
    }
    return () => { current = false; };
  }, [story.id, story.headline, story.originalLanguage, language]);
  return <>{headline}</>;
};

interface NewsFeedProps {
  stories: NewsStory[];
  loading: boolean;
  error: string | null;
  activeCategory: string;
  onSelectCategory: (cat: string) => void;
  sourceFilter?: 'all' | 'wire' | 'demo';
  onSelectSourceFilter?: (src: 'all' | 'wire' | 'demo') => void;
  bookmarkedIds: Set<string>;
  speakingStoryId: string | null;
  simplifiedMode?: boolean;
  onListen: (story: NewsStory, mode?: 'summary' | 'overview') => Promise<StoryTranslationPayload | null>;
  onStopListen: () => void;
  onToggleBookmark: (story: NewsStory) => void;
  onShare: (story: NewsStory) => void;
  onAskAI: (story: NewsStory) => void;
  onOpenDetail: (story: NewsStory, initialTab?: 'overview' | 'radar' | 'dna' | 'ripple') => void;
  onRetry: () => void;
}

export const NewsFeed: React.FC<NewsFeedProps> = ({
  stories,
  loading,
  error,
  activeCategory,
  onSelectCategory,
  sourceFilter = 'all',
  onSelectSourceFilter,
  bookmarkedIds,
  speakingStoryId,
  simplifiedMode = false,
  onListen,
  onStopListen,
  onToggleBookmark,
  onShare,
  onAskAI,
  onOpenDetail,
  onRetry,
}) => {
  const { t, formatNumber, languageState } = useI18n();
  const [swipeDeckMode, setSwipeDeckMode] = useState(false);
  const [deckIndex, setDeckIndex] = useState(0);
  const touchStartX = useRef<number | null>(null);

  const hindi = languageState.interfaceLanguage === 'hi';
  const categories = ['All', 'For You', ...NEWS_CATEGORIES];

  const getCategoryLabel = (cat: string): string => {
    if (cat === 'All') return t('feedAllCategories');
    if (cat === 'For You') return t('feedForYou');
    const key = `cat${cat}` as keyof ReturnType<typeof useI18n>['t'] extends never ? never : Parameters<typeof t>[0];
    return t(key);
  };

  const safeIndex = stories.length > 0 ? Math.min(deckIndex, stories.length - 1) : 0;

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
  };
  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null) return;
    const diff = e.changedTouches[0].clientX - touchStartX.current;
    touchStartX.current = null;
    if (diff < -50 && safeIndex < stories.length - 1) {
      setDeckIndex(safeIndex + 1);
    } else if (diff > 50 && safeIndex > 0) {
      setDeckIndex(safeIndex - 1);
    }
  };

  const showEditorialFrontPage = !swipeDeckMode && stories.length >= 4 && !simplifiedMode;
  const leadStory = stories[0];
  const centerFeature = stories[1];
  const mustReadList = stories.slice(2, 6);
  const moreHeadlinesList = stories.slice(6, 9);
  const remainingFeedStories = showEditorialFrontPage ? stories.slice(2) : stories;

  return (
    <section className="mx-auto w-full max-w-7xl px-4 py-4 sm:px-6">
      {/* Category Navigation Strip */}
      <div className="mb-4 flex flex-col gap-2.5 border-b border-[var(--border-subtle)] pb-3 md:flex-row md:items-center md:justify-between">
        <div
          role="tablist"
          aria-label="News categories"
          className="flex flex-wrap items-center gap-1.5"
        >
          {categories.map((cat) => {
            const active = activeCategory === cat;
            return (
              <button
                key={cat}
                role="tab"
                aria-selected={active}
                type="button"
                data-testid={`cat-pill-${cat}`}
                onClick={() => {
                  onSelectCategory(cat);
                  setDeckIndex(0);
                }}
                className={`shrink-0 rounded-full border px-2.5 py-1 text-[11px] font-semibold transition ${
                  active
                    ? 'border-[var(--accent)] bg-[var(--accent)] text-white shadow-sm'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]'
                }`}
              >
                {getCategoryLabel(cat)}
              </button>
            );
          })}
        </div>

        <div className="flex shrink-0 items-center justify-between gap-2 text-xs">
          {onSelectSourceFilter && (
            <div className="inline-flex rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-0.5">
              {(
                [
                  ['all', t('feedAllCategories')],
                  ['wire', hindi ? 'लाइव समाचार' : 'Live Wire'],
                  ['demo', t('badgeDemoData')],
                ] as const
              ).map(([val, label]) => (
                <button
                  key={val}
                  type="button"
                  data-testid={`source-filter-${val}`}
                  onClick={() => onSelectSourceFilter(val)}
                  className={`rounded-lg px-2 py-1 text-[11px] font-semibold transition ${
                    sourceFilter === val
                      ? 'bg-[var(--accent)] text-white'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          )}
          <span className="inline-flex items-center gap-1 text-[var(--text-secondary)]">
            <Sparkles className="h-3.5 w-3.5 text-[var(--accent)]" />
            <span>
              {formatNumber(stories.length)} {t('feedStoryCount')}
            </span>
          </span>
          <button
            type="button"
            onClick={() => setSwipeDeckMode((m) => !m)}
            aria-pressed={swipeDeckMode}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1 text-xs font-semibold text-[var(--text-primary)] hover:border-[var(--border-strong)]"
          >
            {swipeDeckMode ? <LayoutGrid className="h-3.5 w-3.5" /> : <Layers className="h-3.5 w-3.5" />}
            <span>{swipeDeckMode ? t('navHome') : (hindi ? 'स्वाइप करें' : 'Swipe')}</span>
          </button>
        </div>
      </div>

      {/* Loading Skeletons */}
      {loading && (
        <div className="grid gap-5 lg:grid-cols-12">
          <div className="h-[420px] animate-pulse rounded-2xl bg-[var(--bg-surface)] lg:col-span-5" />
          <div className="h-[420px] animate-pulse rounded-2xl bg-[var(--bg-surface)] lg:col-span-4" />
          <div className="h-[420px] animate-pulse rounded-2xl bg-[var(--bg-surface)] lg:col-span-3" />
        </div>
      )}

      {/* Error State */}
      {!loading && error && (
        <div className="rounded-2xl border border-red-500/30 bg-red-500/10 p-6 text-center">
          <p className="text-sm font-medium text-red-400">{error}</p>
          <button
            type="button"
            onClick={onRetry}
            className="mt-3 rounded-xl bg-[var(--accent)] px-4 py-2 text-xs font-semibold text-white"
          >
            {t('actionRetry')}
          </button>
        </div>
      )}

      {/* Empty State */}
      {!loading && !error && stories.length === 0 && (
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-10 text-center">
          <p className="text-sm text-[var(--text-secondary)]">{t('searchNoResults')}</p>
        </div>
      )}

      {/* Swipe Deck Mode */}
      {!loading && !error && stories.length > 0 && swipeDeckMode && (
        <div
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
          onKeyDown={(e) => {
            if (e.key === 'ArrowRight' && safeIndex < stories.length - 1) setDeckIndex(safeIndex + 1);
            if (e.key === 'ArrowLeft' && safeIndex > 0) setDeckIndex(safeIndex - 1);
          }}
          tabIndex={0}
          className="mx-auto max-w-3xl focus:outline-none"
        >
          <div className="mb-3 flex items-center justify-between text-xs text-[var(--text-secondary)]">
            <span>{t('feedSwipeHint')}</span>
            <span>
              {formatNumber(safeIndex + 1)} / {formatNumber(stories.length)}
            </span>
          </div>
          <NewsCard
            story={stories[safeIndex]}
            variant="horizontal"
            isBookmarked={bookmarkedIds.has(stories[safeIndex].id)}
            isSpeaking={speakingStoryId === stories[safeIndex].id}
            simplifiedMode={simplifiedMode}
            onListen={onListen}
            onStopListen={onStopListen}
            onToggleBookmark={onToggleBookmark}
            onShare={onShare}
            onAskAI={onAskAI}
            onOpenDetail={onOpenDetail}
          />
          <div className="mt-4 flex items-center justify-between">
            <button
              type="button"
              disabled={safeIndex === 0}
              onClick={() => setDeckIndex((i) => Math.max(0, i - 1))}
              className="inline-flex items-center gap-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-2 text-xs font-semibold disabled:opacity-40"
            >
              <ChevronLeft className="h-4 w-4" />
              <span>{t('prevStory')}</span>
            </button>
            <button
              type="button"
              disabled={safeIndex >= stories.length - 1}
              onClick={() => setDeckIndex((i) => Math.min(stories.length - 1, i + 1))}
              className="inline-flex items-center gap-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-2 text-xs font-semibold disabled:opacity-40"
            >
              <span>{t('nextStory')}</span>
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      {/* Al Jazeera-inspired 3-Column Editorial Front Page */}
      {!loading && !error && showEditorialFrontPage && (
        <div className="mb-8 grid gap-5 lg:grid-cols-12">
          {/* Column 1: Main Lead Hero Story (5 cols) */}
          <div className="lg:col-span-5">
            {leadStory && (
              <NewsCard
                story={leadStory}
                variant="hero"
                isBookmarked={bookmarkedIds.has(leadStory.id)}
                isSpeaking={speakingStoryId === leadStory.id}
                onListen={onListen}
                onStopListen={onStopListen}
                onToggleBookmark={onToggleBookmark}
                onShare={onShare}
                onAskAI={onAskAI}
                onOpenDetail={onOpenDetail}
              />
            )}
          </div>

          {/* Column 2: Secondary Photo Feature (4 cols) */}
          <div className="flex flex-col gap-4 lg:col-span-4">
            {centerFeature && (
              <NewsCard
                story={centerFeature}
                variant="feature"
                isBookmarked={bookmarkedIds.has(centerFeature.id)}
                isSpeaking={speakingStoryId === centerFeature.id}
                onListen={onListen}
                onStopListen={onStopListen}
                onToggleBookmark={onToggleBookmark}
                onShare={onShare}
                onAskAI={onAskAI}
                onOpenDetail={onOpenDetail}
              />
            )}
          </div>

          {/* Column 3: MUST READ & MORE HEADLINES Right Rail (3 cols) */}
          <aside className="flex flex-col gap-5 lg:col-span-3" aria-label="Must read and headlines">
            <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 shadow-sm">
              <div className="mb-3 border-s-4 border-[var(--accent)] ps-2.5 text-xs font-extrabold uppercase tracking-wider text-[var(--text-primary)]">
                {hindi ? 'ज़रूर पढ़ें' : 'Must Read'}
              </div>
              <div className="space-y-3.5">
                {mustReadList.map((st, idx) => (
                  <div
                    key={st.id}
                    onClick={() => onOpenDetail(st, 'overview')}
                    className={`cursor-pointer ${
                      idx > 0 ? 'border-t border-[var(--border-subtle)] pt-3' : ''
                    }`}
                  >
                    <div className="flex items-start gap-2.5">
                      <div className="min-w-0 flex-1">
                        <span className="text-[10px] font-bold uppercase text-[var(--accent)]">
                          {getCategoryLabel(st.category)}
                        </span>
                        <h3
                          title={st.headline}
                          className="font-editorial mt-0.5 line-clamp-3 text-[13px] font-semibold leading-snug text-[var(--text-primary)] hover:text-[var(--accent)]"
                        >
                          {<LocalizedHeadline story={st} />}
                        </h3>
                      </div>
                      <img
                        src={st.imageUrl}
                        alt={st.headline}
                        className="h-14 w-20 shrink-0 rounded-md object-cover"
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {moreHeadlinesList.length > 0 && (
              <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 shadow-sm">
                <div className="mb-3 border-s-4 border-[var(--accent-violet)] ps-2.5 text-xs font-extrabold uppercase tracking-wider text-[var(--text-primary)]">
                  {hindi ? 'अन्य सुर्खियाँ' : 'More Headlines'}
                </div>
                <div className="space-y-3">
                  {moreHeadlinesList.map((st, idx) => (
                    <div
                      key={st.id}
                      onClick={() => onOpenDetail(st, 'overview')}
                      className={`flex cursor-pointer items-start gap-2.5 ${
                        idx > 0 ? 'border-t border-[var(--border-subtle)] pt-2.5' : ''
                      }`}
                    >
                      <h3
                        title={st.headline}
                        className="font-editorial line-clamp-2 flex-1 text-[13px] font-semibold leading-snug text-[var(--text-primary)] hover:text-[var(--accent)]"
                      >
                        {<LocalizedHeadline story={st} />}
                      </h3>
                      <img
                        src={st.imageUrl}
                        alt={st.headline}
                        className="h-12 w-16 shrink-0 rounded-md object-cover"
                      />
                    </div>
                  ))}
                </div>
              </div>
            )}
          </aside>
        </div>
      )}

      {/* Full Horizontal Image + Story Editorial Stream */}
      {!loading && !error && !swipeDeckMode && remainingFeedStories.length > 0 && (
        <div className="space-y-4">
          {showEditorialFrontPage && (
            <div className="border-s-4 border-[var(--accent)] ps-3 text-sm font-extrabold uppercase tracking-wider text-[var(--text-primary)]">
              {hindi ? 'ताज़ा रिपोर्ट' : 'Latest Intelligence Reports'}
            </div>
          )}
          <div className="mx-auto max-w-4xl space-y-4 lg:mx-0 lg:max-w-none">
            {remainingFeedStories.map((story) => (
              <NewsCard
                key={story.id}
                story={story}
                variant="horizontal"
                isBookmarked={bookmarkedIds.has(story.id)}
                isSpeaking={speakingStoryId === story.id}
                simplifiedMode={simplifiedMode}
                onListen={onListen}
                onStopListen={onStopListen}
                onToggleBookmark={onToggleBookmark}
                onShare={onShare}
                onAskAI={onAskAI}
                onOpenDetail={onOpenDetail}
              />
            ))}
          </div>
        </div>
      )}
    </section>
  );
};
