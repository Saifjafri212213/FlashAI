import { ReadingLanguageSelect } from './ReadingLanguageSelect';
import { LocalizedHeadline } from './NewsFeed';
import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  AlertTriangle,
  ArrowLeft,
  Bookmark,
  CheckCircle2,
  Clock,
  ExternalLink,
  GitBranch,
  HelpCircle,
  Languages,
  Layers,
  Mic,
  Send,
  Share2,
  Sparkles,
  Volume2,
} from 'lucide-react';
import type { LocaleCode, NewsStory, StoryTranslationPayload } from '@shared/types';
import { useI18n } from '../../i18n/I18nProvider';
import { askStoryAI, translateReadingDetails, translateStory } from '../../shared/api';

interface NewsDetailViewProps {
  story: NewsStory;
  relatedStories: NewsStory[];
  initialTab?: 'overview' | 'radar' | 'dna' | 'ripple';
  isBookmarked: boolean;
  onReadingLanguageChange: (code: LocaleCode) => void;
  onBack: () => void;
  onSelectStory: (story: NewsStory) => void;
  onToggleBookmark: (story: NewsStory) => void;
  onShare: (story: NewsStory) => void;
  onListen: (story: NewsStory, mode?: 'summary' | 'overview') => Promise<StoryTranslationPayload | null>;
  isSpeaking: boolean;
  onStopListen: () => void;
  onOpenInVoiceAgent: (story: NewsStory) => void;
}

export const NewsDetailView: React.FC<NewsDetailViewProps> = ({
  story,
  relatedStories,
  initialTab = 'overview',
  isBookmarked,
  onReadingLanguageChange,
  onBack,
  onSelectStory,
  onToggleBookmark,
  onShare,
  onListen,
  isSpeaking,
  onStopListen,
  onOpenInVoiceAgent,
}) => {
  const { allLocales, languageState, setArticleLanguage, t, formatDate, formatNumber } = useI18n();
  const [activeFocus, setActiveFocus] = useState<'all' | 'overview' | 'radar' | 'dna' | 'ripple'>(
    initialTab === 'overview' ? 'all' : initialTab
  );
  const [translated, setTranslated] = useState<StoryTranslationPayload | null>(null);
  const [showOriginal, setShowOriginal] = useState(true);
  const [translating, setTranslating] = useState(false);
  const [translationAttempt, setTranslationAttempt] = useState(0);
  const [translationError, setTranslationError] = useState<string | null>(null);
  const [imgFailed, setImgFailed] = useState(false);
  const [question, setQuestion] = useState('');
  const [asking, setAsking] = useState(false);
  const [qaMessages, setQaMessages] = useState<
    Array<{
      role: 'user' | 'assistant';
      text: string;
      citations?: Array<{ publisher: string; headline: string; url: string }>;
    }>
  >([]);

  useEffect(() => {
    setActiveFocus(initialTab === 'overview' ? 'all' : initialTab);
  }, [initialTab, story.id]);

  useEffect(() => {
    setArticleLanguage(story.originalLanguage);
    setTranslated(null);
    setShowOriginal(true);
    setTranslationError(null);
    setImgFailed(false);
    setQaMessages([]);
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [story.id, story.originalLanguage, setArticleLanguage]);

  const targetLang = languageState.requestedTranslationLanguage || languageState.interfaceLanguage;
  const hindi = languageState.interfaceLanguage === 'hi';
  const [detailText, setDetailText] = useState<Record<string, string>>({});
  const [detailsIncomplete, setDetailsIncomplete] = useState(false);
  const [detailAttempt, setDetailAttempt] = useState(0);
  useEffect(() => {
    setDetailText({});
    setDetailsIncomplete(false);
    if (targetLang === story.originalLanguage) return;
    const controller = new AbortController();
    translateReadingDetails(story.id, targetLang, controller.signal).then(result => {
      if (controller.signal.aborted) return;
      setDetailText(result.text);
      setDetailsIncomplete(!result.complete);
    }).catch(() => { if (!controller.signal.aborted) setDetailsIncomplete(true); });
    return () => controller.abort();
  }, [story.id, story.originalLanguage, targetLang, detailAttempt]);
  const detail = (source: string) => !showOriginal && Object.hasOwn(detailText, source) ? detailText[source] : source;
  const cleanPublisher = story.publisher.replace(/\s*\(Demo Newsroom\)/i, '');

  useEffect(() => {
    let current = true;
    setTranslated(null);
    setShowOriginal(true);
    setTranslationError(null);
    setTranslating(targetLang !== story.originalLanguage);
    if (targetLang !== story.originalLanguage) {
      void translateStory(story, targetLang).then((res) => {
        if (!current) return;
        setTranslated(res.translation);
        setShowOriginal(false);
      }).catch(() => { if (current) setTranslationError(t('translationFailedNotice')); })
        .finally(() => { if (current) setTranslating(false); });
    }
    return () => { current = false; };
  }, [story.id, story.originalLanguage, targetLang, t, translationAttempt]);


  const handleTranslate = () => {
    if (translated) setShowOriginal(value => !value);
    else if (targetLang !== story.originalLanguage) setTranslationAttempt(value => value + 1);
  };

  const handleAsk = async (promptText?: string) => {
    const q = (promptText ?? question).trim();
    if (!q || asking) return;
    if (!promptText) setQuestion('');
    setQaMessages((prev) => [...prev, { role: 'user', text: q }]);
    setAsking(true);
    try {
      const res = await askStoryAI({ storyId: story.id, question: q, targetLanguage: targetLang });
      setQaMessages((prev) => [
        ...prev,
        { role: 'assistant', text: res.answer, citations: res.citations },
      ]);
    } catch {
      setQaMessages((prev) => [...prev, { role: 'assistant', text: t('errorGeneric') }]);
    } finally {
      setAsking(false);
    }
  };

  const activeHeadline = !showOriginal && translated ? translated.headline : story.headline;
  const activeSummary = !showOriginal && translated ? translated.summary : story.summary;
  const activeOverview = !showOriginal && translated ? translated.deepOverview : story.deepOverview;
  const activeTakeaways = !showOriginal && translated ? translated.keyTakeaways : story.keyTakeaways;
  const activeUnknowns = !showOriginal && translated ? translated.unknowns : story.unknowns;

  const showOverview = activeFocus === 'all' || activeFocus === 'overview';
  const showRadar = activeFocus === 'all' || activeFocus === 'radar';
  const showDna = activeFocus === 'all' || activeFocus === 'dna';
  const showRipple = activeFocus === 'all' || activeFocus === 'ripple';

  return (
    <motion.article
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      data-testid="story-detail-modal"
      className="mx-auto w-full max-w-6xl px-4 py-5 sm:px-6"
    >
      {/* Top Breadcrumb & Section Navigation */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-subtle)] pb-3.5">
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <button
            type="button"
            data-testid="close-story-detail"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1.5 font-semibold text-[var(--text-primary)] transition hover:border-[var(--accent)] hover:text-[var(--accent)]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>{t('navHome')}</span>
          </button>
          <span className="text-[var(--text-muted)]">/</span>
          <span className="font-bold uppercase tracking-wider text-[var(--accent)]">
            {t(`cat${story.category}`)}
          </span>
          <span className="text-[var(--text-muted)]">•</span>
          <span className="text-[var(--text-secondary)]">
            {story.location.city}, {story.location.country}
          </span>
          {story.isDemoData ? (
            <span className="rounded-full bg-amber-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-amber-600 dark:text-amber-300">
              {t('badgeDemoData')}
            </span>
          ) : (
            <span className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-600 dark:text-emerald-300">
              {hindi ? 'लाइव समाचार' : 'Live Wire'}
            </span>
          )}
        </div>

        {/* Intelligence Focus Filter Tabs */}
        <div className="flex flex-wrap gap-1.5">
          {[
            { id: 'all', label: hindi ? 'पूरी खबर' : 'Full Explainer', icon: Sparkles },
            { id: 'overview', label: t('actionReadMore'), icon: Sparkles },
            { id: 'radar', label: t('radarTitle'), icon: Layers },
            { id: 'dna', label: t('dnaTitle'), icon: Clock },
            { id: 'ripple', label: t('rippleTitle'), icon: GitBranch },
          ].map((item) => {
            const Icon = item.icon;
            const active = activeFocus === item.id;
            return (
              <button
                key={item.id}
                type="button"
                data-testid={`detail-tab-${item.id}`}
                onClick={() => setActiveFocus(item.id as typeof activeFocus)}
                className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold transition ${
                  active
                    ? 'bg-[var(--accent)] text-white'
                    : 'border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                <Icon className="h-3 w-3" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main 2-Column Editorial Article Layout (8 cols article + 4 cols sticky sidebar) */}
      <div className="grid gap-8 lg:grid-cols-12">
        {/* Left/Main Long-Form Explainer Column */}
        <div className="min-w-0 space-y-6 lg:col-span-8">
          <header>
            <div className="mb-2 flex flex-wrap items-center gap-2">
              {!showOriginal && translated?.isAiTranslated && (
                <span className="rounded-full bg-[var(--accent-soft)] px-2.5 py-0.5 text-xs font-semibold text-[var(--accent)]">
                  {t('badgeAiTranslated')}
                </span>
              )}
              <span className="text-xs font-bold uppercase tracking-wider text-[var(--accent)]">
                {story.tags.slice(0, 3).map(detail).join(' • ')}
              </span>
            </div>

            <h1 className="font-editorial text-2xl font-bold leading-tight text-[var(--text-primary)] sm:text-4xl">
              {activeHeadline}
            </h1>

            {/* Editorial Standfirst / Deck */}
            <p className="mt-3 text-base leading-relaxed text-[var(--text-secondary)] sm:text-lg">
              {activeSummary}
            </p>

            {/* Byline + Timestamp + Action Strip */}
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-y border-[var(--border-subtle)] py-3">
              <div className="text-xs text-[var(--text-secondary)]">
                <strong className="text-[var(--text-primary)]">{cleanPublisher}</strong> •{' '}
                <span>{formatDate(story.publishedAt)}</span> •{' '}
                <span className="font-medium text-[var(--accent)]">
                  {formatNumber(story.mergedSourceCount)} {t('feedMergedSources')}
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                <ReadingLanguageSelect onChange={onReadingLanguageChange} />
                <button
                  type="button"
                  onClick={() => {
                    if (isSpeaking) { onStopListen(); return; }
                    void onListen(story, 'overview').then((result) => {
                      if (result) { setTranslated(result); setShowOriginal(false); }
                    });
                  }}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--bg-elevated)] px-3 py-1.5 text-xs font-semibold hover:bg-[var(--bg-card-hover)]"
                >
                  <Volume2 className="h-3.5 w-3.5" />
                  <span>{isSpeaking ? t('actionStopListening') : t('actionListen')}</span>
                </button>
                <button
                  type="button"
                  data-testid="detail-save-btn"
                  onClick={() => onToggleBookmark(story)}
                  className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold ${
                    isBookmarked
                      ? 'bg-[var(--accent-soft)] text-[var(--accent)]'
                      : 'bg-[var(--bg-elevated)] text-[var(--text-secondary)]'
                  }`}
                >
                  <Bookmark className="h-3.5 w-3.5" />
                  <span>{isBookmarked ? t('actionSaved') : t('actionSave')}</span>
                </button>
                <button
                  type="button"
                  onClick={() => onShare(story)}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--bg-elevated)] px-3 py-1.5 text-xs font-semibold text-[var(--text-secondary)]"
                >
                  <Share2 className="h-3.5 w-3.5" />
                  <span>{t('actionShare')}</span>
                </button>
                <button
                  type="button"
                  disabled={translating || targetLang === story.originalLanguage}
                  onClick={handleTranslate}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--bg-elevated)] px-3 py-1.5 text-xs font-semibold text-[var(--text-secondary)]"
                >
                  <Languages className="h-3.5 w-3.5" />
                  <span>
                    {showOriginal
                      ? `${t('actionTranslate')} (${allLocales.find((l) => l.code === targetLang)?.nativeName || targetLang})`
                      : t('actionViewOriginal')}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => onOpenInVoiceAgent(story)}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--accent)] px-3 py-1.5 text-xs font-semibold text-white"
                >
                  <Mic className="h-3.5 w-3.5" />
                  <span>{t('actionAskAI')}</span>
                </button>
              </div>
            </div>

            {translating && <p role="status" className="mt-3 text-sm">{t('actionTranslate')}…</p>}
            {detailsIncomplete && !showOriginal && (
              <p role="status" className="mt-3 text-sm">
                {t('translationFailedNotice')}{' '}
                <button className="underline" onClick={() => setDetailAttempt(n => n + 1)}>{t('actionRetry')}</button>
              </p>
            )}
            {translationError && (
              <div className="mt-3 flex items-center gap-2 rounded-xl border border-amber-500/40 bg-amber-500/10 px-3 py-2 text-xs text-amber-600 dark:text-amber-300">
                <AlertTriangle className="h-4 w-4 shrink-0" />
                <span>{translationError}</span>
                <button className="underline" onClick={handleTranslate}>{t('actionRetry')}</button>
              </div>
            )}
          </header>

          {/* Wide Editorial Hero Figure with Caption */}
          {showOverview && (
            <figure className="overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
              <img
                src={imgFailed ? '/covers/world-diplomacy.webp' : story.imageUrl}
                alt={activeHeadline}
                onError={() => setImgFailed(true)}
                className="max-h-[430px] w-full object-cover"
              />
              <figcaption className="border-t border-[var(--border-subtle)] bg-[var(--bg-elevated)]/70 px-4 py-2.5 text-xs text-[var(--text-secondary)]">
                {activeHeadline} — <strong>{cleanPublisher}</strong> ({story.location.city},{' '}
                {story.location.country})
              </figcaption>
            </figure>
          )}

          {/* Section 1: Explainer Overview & Verified Takeaways */}
          {showOverview && (
            <section className="space-y-5">
              <h2 className="font-editorial text-2xl font-bold text-[var(--text-primary)]">
                {t('langStateArticle')}
              </h2>
              <p className="whitespace-pre-line text-[15px] leading-[1.75] text-[var(--text-secondary)]">
                {activeOverview}
              </p>

              <div className="rounded-2xl border-s-4 border-[var(--accent)] bg-[var(--bg-surface)] p-5 shadow-sm">
                <h3 className="mb-2.5 text-xs font-bold uppercase tracking-wider text-[var(--text-primary)]">
                  {t('radarSharedFacts')}
                </h3>
                <ul className="space-y-2 text-sm text-[var(--text-secondary)]">
                  {activeTakeaways.map((item) => (
                    <li key={item} className="flex items-start gap-2">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="rounded-2xl border border-amber-500/35 bg-amber-500/10 p-5">
                <h3 className="mb-2 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-amber-600 dark:text-amber-300">
                  <HelpCircle className="h-4 w-4" />
                  <span>{t('badgeUnknowns')}</span>
                </h3>
                <ul className="list-disc space-y-1.5 ps-5 text-sm leading-relaxed text-[var(--text-secondary)]">
                  {activeUnknowns.map((u) => (
                    <li key={u}>{u}</li>
                  ))}
                </ul>
              </div>

              <div className="flex items-center justify-between rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-3 text-xs">
                <a
                  href={story.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-bold text-[var(--accent)] hover:underline"
                >
                  <span>{t('actionOpenSource')} ({cleanPublisher})</span>
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </div>
            </section>
          )}

          {/* Section 2: Perspective Radar */}
          {showRadar && (
            <section
              className="space-y-4 border-t border-[var(--border-subtle)] pt-6"
              data-testid="perspective-radar-view"
            >
              <div>
                <h2 className="font-editorial text-2xl font-bold text-[var(--text-primary)]">
                  {t('radarTitle')}
                </h2>
                <p className="mt-1 text-sm text-[var(--text-secondary)]">{t('radarSubtitle')}</p>
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-4">
                  <h3 className="mb-2 text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-300">
                    {t('radarSharedFacts')}
                  </h3>
                  <ul className="list-disc space-y-1.5 ps-4 text-xs leading-relaxed text-[var(--text-primary)]">
                    {story.sharedFacts.map((f) => (
                      <li key={f}>{detail(f)}</li>
                    ))}
                  </ul>
                </div>

                <div className="rounded-2xl border border-amber-500/30 bg-amber-500/10 p-4">
                  <h3 className="mb-2 text-xs font-bold uppercase tracking-wider text-amber-600 dark:text-amber-300">
                    {t('radarUnknowns')}
                  </h3>
                  <ul className="list-disc space-y-1.5 ps-4 text-xs leading-relaxed text-[var(--text-primary)]">
                    {activeUnknowns.map((u) => (
                      <li key={u}>{u}</li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
                <h3 className="mb-2 text-xs font-bold uppercase tracking-wider text-[var(--text-primary)]">
                  {t('radarDifferences')}
                </h3>
                <ul className="list-disc space-y-1.5 ps-4 text-xs text-[var(--text-secondary)]">
                  {story.differingPerspectives.map((d) => (
                    <li key={d}>{detail(d)}</li>
                  ))}
                </ul>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                {story.sources.map((src) => (
                  <div
                    key={src.id}
                    className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 shadow-sm"
                  >
                    <div className="mb-1 flex items-center justify-between gap-2 text-[11px] text-[var(--text-secondary)]">
                      <span className="font-bold text-[var(--accent)]">{src.publisher}</span>
                      <span>{formatDate(src.publishedAt)}</span>
                    </div>
                    <h4 className="font-editorial text-sm font-bold text-[var(--text-primary)]">
                      {detail(src.headline)}
                    </h4>
                    <p className="mt-1.5 text-xs text-[var(--text-secondary)]">{detail(src.angle)}</p>
                    <div className="mt-2 text-[11px] text-[var(--text-muted)]">
                      <strong>{hindi ? 'मुख्य ज़ोर' : 'Emphasis'}</strong> {detail(src.emphasis)}
                    </div>
                    <ul className="mt-2 list-disc space-y-1 ps-4 text-[11px] text-[var(--text-secondary)]">
                      {src.claims.map((c) => (
                        <li key={c}>{detail(c)}</li>
                      ))}
                    </ul>
                    <a
                      href={src.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-3 inline-flex items-center gap-1 text-[11px] font-semibold text-[var(--accent)] hover:underline"
                    >
                      <span>{t('actionOpenSource')}</span>
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Section 3: Event DNA Timeline & Claim Evolution */}
          {showDna && (
            <section
              className="space-y-4 border-t border-[var(--border-subtle)] pt-6"
              data-testid="event-dna-view"
            >
              <div>
                <h2 className="font-editorial text-2xl font-bold text-[var(--text-primary)]">
                  {t('dnaTitle')}
                </h2>
                <p className="mt-1 text-sm text-[var(--text-secondary)]">{t('dnaSubtitle')}</p>
              </div>

              <div className="relative space-y-4 border-s-2 border-[var(--border-strong)] ps-5">
                {story.timeline.map((entry) => (
                  <div
                    key={entry.id}
                    className="relative rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4"
                  >
                    <span
                      className={`absolute -start-[27px] top-4 h-3 w-3 rounded-full border-2 border-[var(--bg-canvas)] ${
                        entry.phase === 'correction'
                          ? 'bg-amber-400'
                          : entry.phase === 'official'
                            ? 'bg-emerald-500'
                            : 'bg-[var(--accent)]'
                      }`}
                    />
                    <div className="mb-1 flex flex-wrap items-center justify-between gap-2 text-[11px]">
                      <span className="rounded-full bg-[var(--bg-elevated)] px-2 py-0.5 font-bold uppercase tracking-wider text-[var(--accent)]">
                        {detail(entry.phase)}
                      </span>
                      <span className="text-[var(--text-muted)]">{formatDate(entry.timestamp)}</span>
                    </div>
                    <h4 className="text-sm font-bold text-[var(--text-primary)]">{detail(entry.title)}</h4>
                    <p className="mt-1 text-xs text-[var(--text-secondary)]">{detail(entry.detail)}</p>
                    <a
                      href={entry.sourceUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-2 inline-flex items-center gap-1 text-[11px] font-semibold text-[var(--accent)] hover:underline"
                    >
                      <span>{entry.sourcePublisher}</span>
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  </div>
                ))}
              </div>

              <div className="space-y-2">
                <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--text-primary)]">
                  {hindi ? 'दावों की जाँच' : 'Claim Tracker & Fact Evolution'}
                </h3>
                {story.claims.map((cl) => (
                  <div
                    key={cl.id}
                    className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3.5 text-xs"
                  >
                    <div className="mb-1 flex flex-wrap items-center justify-between gap-2">
                      <span className="font-semibold text-[var(--text-primary)]">{cl.sourcePublisher}</span>
                      <span className="rounded-full bg-[var(--accent-soft)] px-2.5 py-0.5 text-[10px] font-bold uppercase text-[var(--accent)]">
                        {detail(cl.status)}
                      </span>
                    </div>
                    <p className="text-[var(--text-primary)]">{detail(cl.claim)}</p>
                    <p className="mt-1 text-[11px] text-[var(--text-secondary)]">{detail(cl.evidenceNote)}</p>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Section 4: Ripple Effect Implications */}
          {showRipple && (
            <section
              className="space-y-4 border-t border-[var(--border-subtle)] pt-6"
              data-testid="ripple-effect-view"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="font-editorial text-2xl font-bold text-[var(--text-primary)]">
                    {t('rippleTitle')}
                  </h2>
                  <p className="mt-1 text-sm text-[var(--text-secondary)]">{t('rippleSubtitle')}</p>
                </div>
                <span className="rounded-full bg-violet-500/20 px-3 py-1 text-xs font-bold text-violet-600 dark:text-violet-300">
                  {t('badgeAiAnalysis')}
                </span>
              </div>

              <div className="grid gap-4 md:grid-cols-3">
                {story.rippleEffect.map((item) => {
                  const groupLabel =
                    item.group === 'students'
                      ? t('rippleStudents')
                      : item.group === 'businesses'
                        ? t('rippleBusinesses')
                        : t('rippleSociety');
                  return (
                    <div
                      key={item.group}
                      className="flex flex-col rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 shadow-sm"
                    >
                      <div className="mb-2 flex items-center justify-between">
                        <h4 className="text-sm font-bold text-[var(--text-primary)]">{groupLabel}</h4>
                        <span className="rounded-full bg-violet-500/15 px-2 py-0.5 text-[10px] font-semibold text-violet-600 dark:text-violet-300">
                          {t('badgeAiAnalysis')}
                        </span>
                      </div>
                      <div className="mb-3">
                        <div className="mb-1 text-[11px] font-bold uppercase text-emerald-600 dark:text-emerald-400">
                          {t('rippleConfirmed')}
                        </div>
                        <ul className="list-disc space-y-1 ps-4 text-xs text-[var(--text-secondary)]">
                          {item.confirmedConsequences.map((c) => (
                            <li key={c}>{detail(c)}</li>
                          ))}
                        </ul>
                      </div>
                      <div className="mb-3">
                        <div className="mb-1 text-[11px] font-bold uppercase text-sky-600 dark:text-sky-400">
                          {t('rippleImplications')}
                        </div>
                        <ul className="list-disc space-y-1 ps-4 text-xs text-[var(--text-secondary)]">
                          {item.potentialImplications.map((p) => (
                            <li key={p}>{detail(p)}</li>
                          ))}
                        </ul>
                      </div>
                      <p className="mt-auto border-t border-[var(--border-subtle)] pt-2 text-[11px] text-[var(--text-muted)]">
                        {detail(item.reasoning)}
                      </p>
                    </div>
                  );
                })}
              </div>
            </section>
          )}
        </div>

        {/* Right Sticky Editorial Rail: Ask FlashAI Interrogator + Recommended Stories */}
        <aside className="min-w-0 space-y-6 lg:col-span-4">
          <div className="sticky top-24 space-y-6">
            {/* Inline Story Interrogator Card */}
            <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 shadow-sm">
              <div className="mb-2 border-s-4 border-[var(--accent)] ps-2.5 text-xs font-extrabold uppercase tracking-wider text-[var(--text-primary)]">
                {t('actionAskAI')}
              </div>
              <div className="mb-3 flex flex-wrap gap-1.5">
                {[
                  hindi ? 'आसान भाषा में सार बताइए' : 'Summarize in simple beginner terms',
                  hindi ? 'अभी क्या अनिश्चित है?' : 'What is still uncertain?',
                  hindi ? 'अलग-अलग स्रोत क्या कहते हैं?' : 'Compare what different sources say',
                ].map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => handleAsk(preset)}
                    className="rounded-full border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2.5 py-1 text-[11px] text-[var(--text-secondary)] hover:border-[var(--accent)] hover:text-[var(--text-primary)]"
                  >
                    {preset}
                  </button>
                ))}
              </div>

              {qaMessages.length > 0 && (
                <div className="mb-3 max-h-60 space-y-2 overflow-y-auto pe-1">
                  {qaMessages.map((msg, i) => (
                    <div
                      key={i}
                      className={`rounded-xl p-3 text-xs leading-relaxed ${
                        msg.role === 'user'
                          ? 'bg-[var(--accent-soft)] text-[var(--text-primary)]'
                          : 'border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-secondary)]'
                      }`}
                    >
                      <div className="whitespace-pre-line">{msg.text}</div>
                      {msg.citations && msg.citations.length > 0 && (
                        <div className="mt-2 flex flex-wrap gap-1">
                          {msg.citations.map((c) => (
                            <a
                              key={c.url}
                              href={c.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 rounded-full bg-[var(--bg-surface)] px-2 py-0.5 text-[10px] font-semibold text-[var(--accent)] hover:underline"
                            >
                              <span>{c.publisher}</span>
                              <ExternalLink className="h-2.5 w-2.5" />
                            </a>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  void handleAsk();
                }}
                className="flex gap-2"
              >
                <input
                  type="text"
                  value={question}
                  onChange={(e) => setQuestion(e.target.value)}
                  placeholder={t('agentInputPlaceholder')}
                  className="min-w-0 flex-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2 text-xs text-[var(--text-primary)] focus:border-[var(--accent)] focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={asking || !question.trim()}
                  className="inline-flex items-center gap-1 rounded-xl bg-[var(--accent)] px-3 py-2 text-xs font-semibold text-white disabled:opacity-50"
                >
                  <Send className="h-3.5 w-3.5" />
                </button>
              </form>
            </div>

            {/* Recommended Stories Rail (matching Al Jazeera's right rail) */}
            {relatedStories.length > 0 && (
              <div
                data-testid="recommended-stories-rail"
                className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 shadow-sm"
              >
                <div className="mb-3 border-s-4 border-[var(--accent)] ps-2.5 text-xs font-extrabold uppercase tracking-wider text-[var(--text-primary)]">
                  {hindi ? 'संबंधित खबरें' : 'Recommended Stories'}
                </div>
                <div className="space-y-3.5">
                  {relatedStories.slice(0, 5).map((rel, idx) => (
                    <div
                      key={rel.id}
                      onClick={() => onSelectStory(rel)}
                      className={`flex cursor-pointer items-start gap-3 ${
                        idx > 0 ? 'border-t border-[var(--border-subtle)] pt-3' : ''
                      }`}
                    >
                      <div className="min-w-0 flex-1">
                        <span className="text-[10px] font-bold uppercase text-[var(--accent)]">
                          {t(`cat${rel.category}`)}
                        </span>
                        <h3 className="font-editorial mt-0.5 line-clamp-3 text-[13px] font-semibold leading-snug text-[var(--text-primary)] hover:text-[var(--accent)]">
                          <LocalizedHeadline story={rel} />
                        </h3>
                      </div>
                      <img
                        src={rel.imageUrl}
                        alt={rel.headline}
                        className="h-14 w-20 shrink-0 rounded-lg object-cover"
                      />
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Glossary Terms for This Story */}
            {story.glossary.length > 0 && (
              <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 shadow-sm">
                <div className="mb-3 border-s-4 border-[var(--accent-violet)] ps-2.5 text-xs font-extrabold uppercase tracking-wider text-[var(--text-primary)]">
                  {t('quizGlossary')}
                </div>
                <div className="space-y-2.5">
                  {story.glossary.map((g) => (
                    <div key={g.term} className="rounded-xl bg-[var(--bg-elevated)] p-3 text-xs">
                      <div className="font-bold text-[var(--text-primary)]">{detail(g.term)}</div>
                      <p className="mt-1 text-[var(--text-secondary)]">{detail(g.plainExplanation)}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </aside>
      </div>
    </motion.article>
  );
};
