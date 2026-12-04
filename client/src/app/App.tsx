import React, { Suspense, lazy, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  type AgentAction,
  type NavDestination,
  type NewsStory,
  type ProviderCapabilities,
  type StoryTranslationPayload,
  type RegionMode,
  type UserPreferences,
} from '@shared/types';
import { BackgroundVoiceHud } from '../features/voice/BackgroundVoiceHud';
import { NavigationShell } from './NavigationShell';
import { NewsFeed } from '../features/news/NewsFeed';
import { NewsHeader } from '../features/news/NewsHeader';
import { I18nProvider, useI18n } from '../i18n/I18nProvider';
import {
  addBookmark,
  clearHistory,
  fetchBootstrap,
  fetchHistory,
  fetchNews,
  fetchStory,
  removeBookmark,
  updatePreferences,
  translateStory,
} from '../shared/api';
import { VoiceProvider, useVoice } from '../features/voice/VoiceContext';
import { waitForMatchingVoice } from '../features/voice/speechEngine';

const NewsDetailView = lazy(() =>
  import('../features/news/NewsDetailView').then((m) => ({ default: m.NewsDetailView }))
);
const ExploreView = lazy(() =>
  import('../features/explore/ExploreView').then((m) => ({ default: m.ExploreView }))
);
const VoiceAgentView = lazy(() =>
  import('../features/voice/VoiceAgentView').then((m) => ({ default: m.VoiceAgentView }))
);
const SavedView = lazy(() =>
  import('../features/saved/SavedView').then((m) => ({ default: m.SavedView }))
);
const ProfileView = lazy(() =>
  import('../features/settings/ProfileView').then((m) => ({ default: m.ProfileView }))
);
const OnboardingModal = lazy(() =>
  import('../features/settings/OnboardingModal').then((m) => ({ default: m.OnboardingModal }))
);

const LazyViewFallback: React.FC = () => (
  <div className="mx-auto w-full max-w-6xl space-y-4 px-4 py-6 sm:px-6">
    <div className="h-8 w-56 animate-pulse rounded-xl bg-[var(--bg-elevated)]" />
    <div className="h-64 w-full animate-pulse rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]" />
  </div>
);

const DEFAULT_PREFS: UserPreferences = {
  userId: 'default-user',
  onboardingCompleted: false,
  regionMode: 'india',
  interfaceLanguage: 'en',
  preferredTranslationLanguage: 'en',
  preferredConversationLanguage: 'en',
  theme: 'light',
  interests: ['Technology', 'India', 'Science'],
  mutedTopics: [],
  followedTopics: [],
  briefingFormat: 'morning',
  briefingDurationMinutes: 3,
  preferredVoiceURI: '',
  speechRate: 1,
  explanationLevel: 'beginner',
  highContrast: false,
  fontScale: 'normal',
  simplifiedMode: false,
  notificationsEnabled: true,
  alertFrequency: 'important',
};

const FlashAIInnerShell: React.FC<{
  preferences: UserPreferences;
  prefsLoaded: boolean;
  capabilities: ProviderCapabilities | null;
  stories: NewsStory[];
  feedLoading: boolean;
  feedError: string | null;
  activeCategory: string;
  setActiveCategory: (cat: string) => void;
  sourceFilter: 'all' | 'wire' | 'demo';
  setSourceFilter: (s: 'all' | 'wire' | 'demo') => void;
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  bookmarks: Array<{ userId: string; storyId: string; storySnapshot: NewsStory; savedAt: string }>;
  history: Array<{ id: string; kind: string; title: string; createdAt: string }>;
  setHistory: React.Dispatch<
    React.SetStateAction<Array<{ id: string; kind: string; title: string; createdAt: string }>>
  >;
  setBookmarks: React.Dispatch<
    React.SetStateAction<Array<{ userId: string; storyId: string; storySnapshot: NewsStory; savedAt: string }>>
  >;
  destination: NavDestination;
  setDestination: (d: NavDestination) => void;
  loadFeed: (refresh?: boolean) => Promise<void>;
  handleUpdatePreferences: (patch: Partial<UserPreferences>) => Promise<void>;
  pendingModalAction: { storyId: string; tab: 'overview' | 'radar' | 'dna' | 'ripple' } | null;
  clearPendingModalAction: () => void;
  toast: string | null;
  showToast: (msg: string) => void;
}> = ({
  preferences,
  prefsLoaded,
  capabilities,
  stories,
  feedLoading,
  feedError,
  activeCategory,
  setActiveCategory,
  sourceFilter,
  setSourceFilter,
  searchQuery,
  setSearchQuery,
  bookmarks,
  history,
  setHistory,
  setBookmarks,
  destination,
  setDestination,
  loadFeed,
  handleUpdatePreferences,
  pendingModalAction,
  clearPendingModalAction,
  toast,
  showToast,
}) => {
  const { languageState, setInterfaceLanguage, setRequestedTranslationLanguage, setConversationLanguage, t } =
    useI18n();
  const { speechStatus, playbackError, selectStoryAndSpeak, speakText, stopSpeech } = useVoice();

  const [detailStory, setDetailStory] = useState<NewsStory | null>(null);
  const [sharedId, setSharedId] = useState(() => new URL(window.location.href).searchParams.get('story'));
  const [sharedError, setSharedError] = useState<'storyUnavailable' | 'errorGeneric' | null>(null);
  const [sharedAttempt, setSharedAttempt] = useState(0);

  useEffect(() => {
    if (!sharedId) return;
    const controller = new AbortController();
    setSharedError(null);
    fetchStory(sharedId, controller.signal).then(({ story }) => {
      if (!controller.signal.aborted) setDetailStory(story);
    }).catch((error) => {
      if (!controller.signal.aborted) setSharedError(error.status === 404 ? 'storyUnavailable' : 'errorGeneric');
    });
    return () => controller.abort();
  }, [sharedId, sharedAttempt]);

  const leaveSharedStory = () => {
    if (!sharedId) return;
    const url = new URL(window.location.href);
    url.searchParams.delete('story');
    window.history.replaceState(window.history.state, '', url);
    setSharedId(null);
    setSharedError(null);
  };

  const [detailTab, setDetailTab] = useState<'overview' | 'radar' | 'dna' | 'ripple'>('overview');
  const [speakingCardStoryId, setSpeakingCardStoryId] = useState<string | null>(null);
  const listenRequest = useRef(0);
  const preparingListen = useRef(false);

  useEffect(() => {
    if (playbackError) showToast(t('voiceUnavailable'));
  }, [playbackError, showToast, t]);

  useEffect(() => () => {
    listenRequest.current += 1;
    preparingListen.current = false;
    stopSpeech();
    setSpeakingCardStoryId(null);
  }, [languageState.requestedTranslationLanguage, detailStory?.id, destination]);

  useEffect(() => {
    if (pendingModalAction) {
      const found = stories.find((s) => s.id === pendingModalAction.storyId);
      if (found) {
        setDetailStory(found);
        setDetailTab(pendingModalAction.tab);
      }
      clearPendingModalAction();
    }
  }, [pendingModalAction, stories, clearPendingModalAction]);

  useEffect(() => {
    if (speechStatus === 'idle' && !preparingListen.current) {
      setSpeakingCardStoryId(null);
    }
  }, [speechStatus]);

  const bookmarkedIds = useMemo(() => new Set(bookmarks.map((b) => b.storyId)), [bookmarks]);

  const relatedStories = useMemo(() => {
    if (!detailStory) return [];
    const byId = stories.filter(
      (s) => s.id !== detailStory.id && detailStory.relatedStoryIds.includes(s.id)
    );
    const sameCategory = stories.filter(
      (s) =>
        s.id !== detailStory.id &&
        !byId.some((r) => r.id === s.id) &&
        s.category === detailStory.category
    );
    const rest = stories.filter(
      (s) =>
        s.id !== detailStory.id &&
        !byId.some((r) => r.id === s.id) &&
        !sameCategory.some((r) => r.id === s.id)
    );
    return [...byId, ...sameCategory, ...rest].slice(0, 5);
  }, [detailStory, stories]);

  const openStoryDetail = (
    st: NewsStory,
    tab: 'overview' | 'radar' | 'dna' | 'ripple' = 'overview'
  ) => {
    leaveSharedStory();
    setDetailStory(st);
    setDetailTab(tab);
  };

  const handleToggleBookmark = async (story: NewsStory) => {
    if (bookmarkedIds.has(story.id)) {
      const res = await removeBookmark(story.id);
      setBookmarks(res.bookmarks);
      showToast(t('toastRemoved'));
    } else {
      const res = await addBookmark(story.id);
      setBookmarks(res.bookmarks);
      showToast(t('toastSaved'));
    }
  };

  const handleShare = async (story: NewsStory) => {
    const url = new URL(window.location.pathname, window.location.origin);
    url.searchParams.set('story', story.id);
    const shareUrl = url.href;
    if (navigator.share) {
      try {
        await navigator.share({ title: story.headline, text: story.summary, url: shareUrl });
        return;
      } catch (error) {
        if (error instanceof Error && error.name === 'AbortError') return;
      }
    }
    try {
      await navigator.clipboard.writeText(shareUrl);
      showToast(t('toastCopiedLink'));
    } catch {
      window.prompt(t('copyLinkManually'), shareUrl);
    }
  };

  const handleListenStory = async (story: NewsStory, mode: 'summary' | 'overview' = 'summary'): Promise<StoryTranslationPayload | null> => {
    const request = ++listenRequest.current;
    preparingListen.current = true;
    stopSpeech();
    setSpeakingCardStoryId(story.id);
    const language = languageState.requestedTranslationLanguage;
    try {
      const localAudioAvailable = ['en', 'hi', 'hi-Latn'].includes(language);
      const voice = localAudioAvailable || await waitForMatchingVoice(language);
      if (request !== listenRequest.current) return null;
      if (!voice) {
        showToast(t('voiceUnavailable'));
        return null;
      }
      let translation: StoryTranslationPayload | null = null;
      let headline = story.headline;
      let content = mode === 'overview' ? story.deepOverview : story.summary;
      if (language !== story.originalLanguage) {
        const result = await translateStory(story, language);
        if (request !== listenRequest.current) return null;
        if (result.failed || !result.translation) throw new Error('Translation unavailable');
        translation = result.translation;
        headline = result.translation.headline;
        content = mode === 'overview' ? result.translation.deepOverview : result.translation.summary;
        // A failed provider must not pass English content off as a Hindi translation.
        if (language === 'hi' && (!/[\u0900-\u097f]/.test(headline) || !/[\u0900-\u097f]/.test(content))) {
          throw new Error('Hindi translation unavailable');
        }
      }
      if (request !== listenRequest.current) return null;
      preparingListen.current = false;
      speakText(`${headline}. ${content}`, language, 'card');
      return translation;
    } catch {
      if (request === listenRequest.current) showToast(t('translationFailedNotice'));
      return null;
    } finally {
      if (request === listenRequest.current && preparingListen.current) {
        preparingListen.current = false;
        setSpeakingCardStoryId(null);
      }
    }
  };

  const handleStopListen = () => {
    listenRequest.current += 1;
    preparingListen.current = false;
    stopSpeech();
    setSpeakingCardStoryId(null);
  };

  const closeDetail = () => {
    leaveSharedStory();
    setDetailStory(null);
  };

  const handleOpenInAgent = (story: NewsStory) => {
    closeDetail();
    setDestination('agent');
    void selectStoryAndSpeak(story);
  };

  return (
    <>
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:start-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-[var(--accent)] focus:px-3 focus:py-2 focus:text-white"
      >
        {t('skipToContent')}
      </a>

      <NavigationShell
        active={destination}
        onNavigate={(dest) => {
          closeDetail();
          setDestination(dest);
          if (dest === 'saved') {
            void fetchHistory().then((res) => setHistory(res.history));
          }
        }}
        savedCount={bookmarks.length}
      >
        <NewsHeader
          searchQuery={searchQuery}
          onSearchChange={(q) => {
            setSearchQuery(q);
            if (q.trim()) {
              closeDetail();
              if (destination !== 'home') setDestination('home');
            }
          }}
          theme={preferences.theme}
          onToggleTheme={() =>
            void handleUpdatePreferences({ theme: preferences.theme === 'dark' ? 'light' : 'dark' })
          }
          regionMode={preferences.regionMode || 'india'}
          onChangeRegionMode={(mode: RegionMode) => {
            void handleUpdatePreferences({ regionMode: mode });
          }}
          onReadingLanguageChange={(code) => {
            handleStopListen();
            setRequestedTranslationLanguage(code);
            void handleUpdatePreferences({ preferredTranslationLanguage: code });
          }}
          onInterfaceLanguageChange={(code) => {
            handleStopListen();
            setInterfaceLanguage(code);
            setRequestedTranslationLanguage(code);
            setConversationLanguage(code);
            void handleUpdatePreferences({
              interfaceLanguage: code,
              preferredTranslationLanguage: code,
              preferredConversationLanguage: code,
            });
          }}
          onOpenVoiceAgent={() => {
            closeDetail();
            setDestination('agent');
          }}
          onRefresh={() => void loadFeed(true)}
          capabilities={capabilities}
        />

        <main id="main-content" className="min-w-0 flex-1">
          <Suspense fallback={<LazyViewFallback />}>
            {sharedId && !detailStory ? (
              <section className="space-y-4 p-6" aria-live="polite">
                <p>{t(sharedError || 'loadingFeed')}</p>
                {sharedError === 'errorGeneric' && (
                  <button className="me-4 underline" onClick={() => setSharedAttempt(n => n + 1)}>{t('actionRetry')}</button>
                )}
                <button className="underline" onClick={closeDetail}>{t('navHome')}</button>
              </section>
            ) : detailStory ? (
              <NewsDetailView
                story={detailStory}
                relatedStories={relatedStories}
                initialTab={detailTab}
                isBookmarked={bookmarkedIds.has(detailStory.id)}
                onReadingLanguageChange={(code) => {
                  handleStopListen();
                  setRequestedTranslationLanguage(code);
                  void handleUpdatePreferences({ preferredTranslationLanguage: code });
                }}
                onBack={closeDetail}
                onSelectStory={(st) => openStoryDetail(st, 'overview')}
                onToggleBookmark={handleToggleBookmark}
                onShare={handleShare}
                onListen={handleListenStory}
                isSpeaking={speakingCardStoryId === detailStory.id}
                onStopListen={handleStopListen}
                onOpenInVoiceAgent={handleOpenInAgent}
              />
            ) : (
              <>
                {destination === 'home' && (
                  <NewsFeed
                    stories={stories}
                    loading={feedLoading}
                    error={feedError}
                    activeCategory={activeCategory}
                    onSelectCategory={setActiveCategory}
                    sourceFilter={sourceFilter}
                    onSelectSourceFilter={setSourceFilter}
                    bookmarkedIds={bookmarkedIds}
                    speakingStoryId={speakingCardStoryId}
                    simplifiedMode={preferences.simplifiedMode}
                    onListen={handleListenStory}
                    onStopListen={handleStopListen}
                    onToggleBookmark={handleToggleBookmark}
                    onShare={handleShare}
                    onAskAI={handleOpenInAgent}
                    onOpenDetail={(st, tab = 'overview') => openStoryDetail(st, tab)}
                    onRetry={() => void loadFeed(false)}
                  />
                )}

                {destination === 'explore' && (
                  <ExploreView
                    stories={stories}
                    regionMode={preferences.regionMode || 'india'}
                    onOpenStory={(st) => openStoryDetail(st, 'overview')}
                  />
                )}

                {destination === 'agent' && (
                  <VoiceAgentView
                    stories={stories}
                    defaultBriefingFormat={preferences.briefingFormat}
                    defaultBriefingMinutes={preferences.briefingDurationMinutes}
                  />
                )}

                {destination === 'saved' && (
                  <SavedView
                    bookmarks={bookmarks}
                    history={history}
                    onOpenStory={(st) => openStoryDetail(st, 'overview')}
                    onRemoveBookmark={handleToggleBookmark}
                    onAskAI={handleOpenInAgent}
                    onClearMemory={async () => {
                      await clearHistory();
                      setBookmarks([]);
                      setHistory([]);
                    }}
                  />
                )}

                {destination === 'profile' && (
                  <ProfileView
                    preferences={preferences}
                    capabilities={capabilities}
                    onUpdatePreferences={handleUpdatePreferences}
                  />
                )}
              </>
            )}
          </Suspense>
        </main>
      </NavigationShell>

      <BackgroundVoiceHud onExpandFullAgent={() => {
        closeDetail();
        setDestination('agent');
      }} />

      {prefsLoaded && !sharedId && !preferences.onboardingCompleted && (
        <Suspense fallback={null}>
          <OnboardingModal
            open={true}
            preferences={preferences}
            onComplete={handleUpdatePreferences}
          />
        </Suspense>
      )}

      {toast && (
        <div
          role="status"
          data-testid="toast-notification"
          className="fixed bottom-32 end-4 z-50 rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-surface)] px-4 py-2.5 text-xs font-semibold text-[var(--text-primary)] shadow-xl lg:bottom-20"
        >
          {toast}
        </div>
      )}
    </>
  );
};

const FlashAIShell: React.FC = () => {
  const { setInterfaceLanguage, setRequestedTranslationLanguage, setConversationLanguage, t } = useI18n();
  const [destination, setDestination] = useState<NavDestination>('home');
  const [preferences, setPreferences] = useState<UserPreferences>(DEFAULT_PREFS);
  const [prefsLoaded, setPrefsLoaded] = useState(false);
  const [capabilities, setCapabilities] = useState<ProviderCapabilities | null>(null);

  const [stories, setStories] = useState<NewsStory[]>([]);
  const [feedLoading, setFeedLoading] = useState(true);
  const [feedError, setFeedError] = useState<string | null>(null);
  const [activeCategory, setActiveCategory] = useState<string>('All');
  const [sourceFilter, setSourceFilter] = useState<'all' | 'wire' | 'demo'>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');

  const [bookmarks, setBookmarks] = useState<
    Array<{ userId: string; storyId: string; storySnapshot: NewsStory; savedAt: string }>
  >([]);
  const [history, setHistory] = useState<
    Array<{ id: string; kind: string; title: string; createdAt: string }>
  >([]);
  const [pendingModalAction, setPendingModalAction] = useState<{
    storyId: string;
    tab: 'overview' | 'radar' | 'dna' | 'ripple';
  } | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast((curr) => (curr === msg ? null : curr)), 2800);
  }, []);

  const feedRequest = useRef(0);
  const bootStartedRef = useRef(false);
  const tRef = useRef(t);
  tRef.current = t;
  const prefQueueRef = useRef<Promise<void>>(Promise.resolve());
  const lastFetchedQueryKeyRef = useRef<string>('');

  useEffect(() => {
    if (bootStartedRef.current) return;
    bootStartedRef.current = true;
    void (async () => {
      try {
        const boot = await fetchBootstrap();
        const prefs = boot.preferences;
        setPreferences(prefs);
        if (prefs.onboardingCompleted) {
          setInterfaceLanguage(prefs.interfaceLanguage);
          setRequestedTranslationLanguage(prefs.preferredTranslationLanguage);
          setConversationLanguage(prefs.preferredConversationLanguage);
        }
        setCapabilities(boot.capabilities);
        setBookmarks(boot.bookmarks);
        setStories(boot.news.stories);
        lastFetchedQueryKeyRef.current = `All||all|${prefs.regionMode || 'india'}`;
        setFeedError(null);
        setFeedLoading(false);

      } catch {
        setFeedError(tRef.current('errorGeneric'));
        setFeedLoading(false);
      } finally {
        setPrefsLoaded(true);
      }
    })();
  }, [setInterfaceLanguage, setRequestedTranslationLanguage, setConversationLanguage]);

  useEffect(() => {
    const root = document.documentElement;
    root.setAttribute('data-theme', preferences.theme);
    root.setAttribute('data-contrast', preferences.highContrast ? 'high' : 'normal');
    root.setAttribute('data-font-scale', preferences.fontScale);
  }, [preferences.theme, preferences.highContrast, preferences.fontScale]);

  const loadFeed = useCallback(
    async (refresh = false) => {
      if (!prefsLoaded) return;
      const request = ++feedRequest.current;
      setFeedLoading(true);
      setFeedError(null);
      try {
        const region = preferences.regionMode || 'india';
        const res = await fetchNews({
          category: activeCategory,
          q: searchQuery,
          source: sourceFilter,
          region,
          refresh,
        });
        if (request !== feedRequest.current) return;
        setStories(res.stories);
        lastFetchedQueryKeyRef.current = `${activeCategory}|${searchQuery}|${sourceFilter}|${region}`;
      } catch {
        if (request === feedRequest.current) setFeedError(tRef.current('errorGeneric'));
      } finally {
        if (request === feedRequest.current) setFeedLoading(false);
      }
    },
    [activeCategory, searchQuery, sourceFilter, preferences.regionMode, prefsLoaded]
  );

  useEffect(() => {
    if (!prefsLoaded) return;
    ++feedRequest.current;
    const region = preferences.regionMode || 'india';
    const nextKey = `${activeCategory}|${searchQuery}|${sourceFilter}|${region}`;
    if (nextKey === lastFetchedQueryKeyRef.current) {
      setFeedError(null);
      setFeedLoading(false);
      return;
    }
    const delay = searchQuery ? 140 : 0;
    const timer = window.setTimeout(() => {
      void loadFeed(false);
    }, delay);
    return () => window.clearTimeout(timer);
  }, [loadFeed, activeCategory, searchQuery, sourceFilter, preferences.regionMode, prefsLoaded]);

  const handleUpdatePreferences = async (patch: Partial<UserPreferences>) => {
    setPreferences((prev) => ({ ...prev, ...patch }));
    const run = prefQueueRef.current.then(async () => {
      const saved = await updatePreferences(patch);
      setPreferences((curr) => ({ ...saved, ...curr, ...patch }));
      showToast(tRef.current('toastPrefSaved'));
    });
    prefQueueRef.current = run.catch(() => {});
    await run;
  };

  const handleExecuteAppAction = useCallback(
    (action: AgentAction) => {
      if (action.type === 'navigate_app' && typeof action.payload.destination === 'string') {
        setDestination(action.payload.destination as NavDestination);
      } else if (action.type === 'filter_category' && typeof action.payload.category === 'string') {
        setActiveCategory(action.payload.category);
        setDestination('home');
      } else if (action.type === 'save_story' && typeof action.payload.storyId === 'string') {
        const st = stories.find((s) => s.id === action.payload.storyId);
        if (st && !bookmarks.some((b) => b.storyId === st.id)) {
          void addBookmark(st.id).then((res) => setBookmarks(res.bookmarks));
        }
      } else if (action.type === 'open_perspective_radar' && typeof action.payload.storyId === 'string') {
        setPendingModalAction({ storyId: action.payload.storyId, tab: 'radar' });
      } else if (action.type === 'open_event_dna' && typeof action.payload.storyId === 'string') {
        setPendingModalAction({ storyId: action.payload.storyId, tab: 'dna' });
      } else if (action.type === 'open_ripple_effect' && typeof action.payload.storyId === 'string') {
        setPendingModalAction({ storyId: action.payload.storyId, tab: 'ripple' });
      } else if (action.type === 'open_story' && typeof action.payload.storyId === 'string') {
        setPendingModalAction({ storyId: action.payload.storyId, tab: 'overview' });
      }
    },
    [stories, bookmarks]
  );

  return (
    <VoiceProvider
      stories={stories}
      onExecuteAppAction={handleExecuteAppAction}
      defaultSpeechRate={preferences.speechRate}
      defaultVoiceURI={preferences.preferredVoiceURI}
      wisprApiConfigured={Boolean(capabilities?.speech.wisprFlowApiConfigured)}
    >
      <FlashAIInnerShell
        preferences={preferences}
        prefsLoaded={prefsLoaded}
        capabilities={capabilities}
        stories={stories}
        feedLoading={feedLoading}
        feedError={feedError}
        activeCategory={activeCategory}
        setActiveCategory={setActiveCategory}
        sourceFilter={sourceFilter}
        setSourceFilter={setSourceFilter}
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        bookmarks={bookmarks}
        history={history}
        setHistory={setHistory}
        setBookmarks={setBookmarks}
        destination={destination}
        setDestination={setDestination}
        loadFeed={loadFeed}
        handleUpdatePreferences={handleUpdatePreferences}
        pendingModalAction={pendingModalAction}
        clearPendingModalAction={() => setPendingModalAction(null)}
        toast={toast}
        showToast={showToast}
      />
    </VoiceProvider>
  );
};

export default function App() {
  return (
    <I18nProvider>
      <FlashAIShell />
    </I18nProvider>
  );
}
