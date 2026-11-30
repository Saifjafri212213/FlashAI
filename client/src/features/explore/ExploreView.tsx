import React, { useEffect, useMemo, useRef, useState } from 'react';
import 'leaflet/dist/leaflet.css';
import '@xyflow/react/dist/style.css';
import {
  Background,
  Controls,
  ReactFlow,
  type Edge as FlowEdge,
  type Node as FlowNode,
} from '@xyflow/react';
import L from 'leaflet';
import {
  BookOpen,
  CheckCircle2,
  ExternalLink,
  Flame,
  GraduationCap,
  MapPin,
  Network,
  RotateCcw,
  XCircle,
} from 'lucide-react';
import {
  NEWS_CATEGORIES,
  type LocaleCode,
  type NewsStory,
  type QuizQuestion,
  type RegionMode,
} from '@shared/types';
import { useI18n } from '../../i18n/I18nProvider';
import {
  fetchNewsGraph,
  fetchNewsMap,
  fetchTrending,
  generateQuiz,
  submitQuizScore,
} from '../../shared/api';

interface ExploreViewProps {
  stories: NewsStory[];
  regionMode?: RegionMode;
  onOpenStory: (story: NewsStory) => void;
}

export const ExploreView: React.FC<ExploreViewProps> = ({
  stories,
  regionMode = 'india',
  onOpenStory,
}) => {
  const { allLocales, languageState, t, formatDate, formatNumber } = useI18n();
  const [subTab, setSubTab] = useState<'trending' | 'graph' | 'map' | 'learning'>('trending');

  // Trending state
  const [trendingTopics, setTrendingTopics] = useState<
    Array<{ topic: string; storyCount: number; totalMergedReports: number; storyIds: string[]; basis: string }>
  >([]);
  const [topStories, setTopStories] = useState<NewsStory[]>([]);

  // Graph state
  const [graphNodes, setGraphNodes] = useState<FlowNode[]>([]);
  const [graphEdges, setGraphEdges] = useState<FlowEdge[]>([]);
  const [selectedGraphInfo, setSelectedGraphInfo] = useState<{
    label: string;
    detail?: string;
    storyId?: string;
  } | null>(null);

  // Map state
  const [mapCategory, setMapCategory] = useState<string>('All');
  const [mapMarkers, setMapMarkers] = useState<
    Array<{
      storyId: string;
      headline: string;
      summary: string;
      category: string;
      publisher: string;
      publishedAt: string;
      mergedSourceCount: number;
      location: NewsStory['location'];
      url: string;
    }>
  >([]);
  const [selectedMapMarkerId, setSelectedMapMarkerId] = useState<string | null>(null);
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const leafletMapRef = useRef<L.Map | null>(null);

  // Learning / Quiz state
  const [quizDifficulty, setQuizDifficulty] = useState<'beginner' | 'advanced'>('beginner');
  const [quizLang, setQuizLang] = useState<LocaleCode>(languageState.interfaceLanguage);
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [qIndex, setQIndex] = useState(0);
  const [selectedOpt, setSelectedOpt] = useState<number | null>(null);
  const [checked, setChecked] = useState(false);
  const [score, setScore] = useState(0);
  const [quizFinished, setQuizFinished] = useState(false);

  useEffect(() => {
    void fetchTrending().then((res) => {
      setTrendingTopics(res.topics);
      setTopStories(res.topStories);
    });
  }, []);

  useEffect(() => {
    if (subTab !== 'graph') return;
    void fetchNewsGraph().then((res) => {
      const storiesOnly = res.nodes.filter((n) => n.kind === 'story');
      const others = res.nodes.filter((n) => n.kind !== 'story');

      const positioned: FlowNode[] = [
        ...storiesOnly.map((n, idx) => ({
          id: n.id,
          position: { x: 60 + (idx % 3) * 280, y: 40 + Math.floor(idx / 3) * 190 },
          data: { label: n.label, meta: n },
          style: {
            background: '#1a2438',
            color: '#f8fafc',
            border: '1px solid #4f7cff',
            borderRadius: '14px',
            padding: '10px',
            fontSize: '11px',
            width: 220,
          },
        })),
        ...others.map((n, idx) => ({
          id: n.id,
          position: { x: 80 + (idx % 4) * 220, y: 420 + Math.floor(idx / 4) * 110 },
          data: { label: `${n.kind === 'location' ? '📍' : '#'} ${n.label}`, meta: n },
          style: {
            background: n.kind === 'location' ? '#122c2a' : '#231c3d',
            color: '#f8fafc',
            border: n.kind === 'location' ? '1px solid #14b8a6' : '1px solid #8b5cf6',
            borderRadius: '999px',
            padding: '8px 14px',
            fontSize: '11px',
          },
        })),
      ];

      setGraphNodes(positioned);
      setGraphEdges(
        res.edges.map((e) => ({
          id: e.id,
          source: e.source,
          target: e.target,
          label: e.relation,
          animated: e.relation === 'related-story',
          style: { stroke: '#64748b' },
          labelStyle: { fontSize: 10, fill: '#94a3b8' },
        }))
      );
    });
  }, [subTab]);

  useEffect(() => {
    if (subTab !== 'map') return;
    void fetchNewsMap(mapCategory).then((res) => {
      setMapMarkers(res.markers);
      if (res.markers[0]) setSelectedMapMarkerId(res.markers[0].storyId);
    });
  }, [subTab, mapCategory]);

  useEffect(() => {
    if (subTab !== 'map' || !mapContainerRef.current) return;

    if (!leafletMapRef.current) {
      const center: [number, number] = regionMode === 'india' ? [22.5, 78.9] : [22.5, 55.0];
      const zoom = regionMode === 'india' ? 4 : 2;
      const map = L.map(mapContainerRef.current, {
        center,
        zoom,
      });
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; OpenStreetMap contributors',
      }).addTo(map);
      leafletMapRef.current = map;
    } else {
      const center: [number, number] = regionMode === 'india' ? [22.5, 78.9] : [22.5, 55.0];
      leafletMapRef.current.setView(center, regionMode === 'india' ? 4 : 2);
    }

    const map = leafletMapRef.current;
    // Clear existing circle markers
    map.eachLayer((layer) => {
      if (layer instanceof L.CircleMarker) {
        map.removeLayer(layer);
      }
    });

    for (const marker of mapMarkers) {
      const cm = L.circleMarker([marker.location.lat, marker.location.lng], {
        radius: 9,
        color: '#4f7cff',
        fillColor: '#4f7cff',
        fillOpacity: 0.75,
        weight: 2,
      }).addTo(map);

      cm.bindPopup(
        `<strong>${marker.location.city}, ${marker.location.country}</strong><br/>${marker.headline}`
      );
      cm.on('click', () => {
        setSelectedMapMarkerId(marker.storyId);
      });
    }

    setTimeout(() => map.invalidateSize(), 150);
  }, [subTab, mapMarkers, regionMode]);

  useEffect(() => {
    return () => {
      if (leafletMapRef.current) {
        leafletMapRef.current.remove();
        leafletMapRef.current = null;
      }
    };
  }, []);

  const glossaryItems = useMemo(
    () => stories.flatMap((s) => s.glossary).slice(0, 8),
    [stories]
  );

  const handleStartQuiz = async () => {
    const res = await generateQuiz({ language: quizLang, difficulty: quizDifficulty });
    setQuestions(res.questions);
    setQIndex(0);
    setSelectedOpt(null);
    setChecked(false);
    setScore(0);
    setQuizFinished(false);
  };

  const handleCheckAnswer = () => {
    if (selectedOpt === null || !questions[qIndex] || checked) return;
    setChecked(true);
    if (selectedOpt === questions[qIndex].correctIndex) {
      setScore((s) => s + 1);
    }
  };

  const handleNextQuestion = async () => {
    if (qIndex + 1 < questions.length) {
      setQIndex((i) => i + 1);
      setSelectedOpt(null);
      setChecked(false);
    } else {
      setQuizFinished(true);
      await submitQuizScore({ score, total: questions.length, language: quizLang });
    }
  };

  const selectedMarker = mapMarkers.find((m) => m.storyId === selectedMapMarkerId) || mapMarkers[0];

  return (
    <section className="mx-auto w-full max-w-6xl px-4 py-5 sm:px-6">
      {/* Sub-navigation Tabs */}
      <div className="mb-5 flex flex-wrap gap-2">
        {[
          { id: 'trending', label: t('exploreTrending'), icon: Flame },
          { id: 'graph', label: t('exploreGraph'), icon: Network },
          { id: 'map', label: t('exploreMap'), icon: MapPin },
          { id: 'learning', label: t('exploreLearning'), icon: GraduationCap },
        ].map((item) => {
          const Icon = item.icon;
          const active = subTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              data-testid={`explore-tab-${item.id}`}
              onClick={() => setSubTab(item.id as typeof subTab)}
              className={`inline-flex items-center gap-2 rounded-2xl border px-4 py-2 text-xs font-semibold transition ${
                active
                  ? 'border-[var(--accent)] bg-[var(--accent)] text-white'
                  : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              <Icon className="h-4 w-4" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>

      {/* 1. Trending View */}
      {subTab === 'trending' && (
        <div className="grid gap-5 lg:grid-cols-12" data-testid="explore-trending-view">
          <div className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 lg:col-span-5">
            <h2 className="font-editorial mb-3 text-xl font-bold">{t('exploreTrending')}</h2>
            <div className="space-y-2.5">
              {trendingTopics.map((topic) => (
                <div
                  key={topic.topic}
                  className="flex items-center justify-between rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3.5 py-2.5"
                >
                  <div>
                    <div className="text-sm font-semibold">{topic.topic}</div>
                    <div className="text-[11px] text-[var(--text-secondary)]">{topic.basis}</div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      const st = stories.find((s) => topic.storyIds.includes(s.id));
                      if (st) onOpenStory(st);
                    }}
                    className="rounded-xl bg-[var(--accent-soft)] px-3 py-1 text-xs font-semibold text-[var(--accent)]"
                  >
                    {formatNumber(topic.storyCount)}
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 lg:col-span-7">
            <h2 className="font-editorial mb-3 text-xl font-bold">Highest Multi-Source Coverage</h2>
            <div className="space-y-3">
              {topStories.map((st) => (
                <div
                  key={st.id}
                  onClick={() => onOpenStory(st)}
                  className="cursor-pointer rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-4 transition hover:border-[var(--accent)]"
                >
                  <div className="mb-1 flex items-center justify-between text-xs text-[var(--text-secondary)]">
                    <span className="font-semibold text-[var(--accent)]">{st.category}</span>
                    <span>
                      {formatNumber(st.mergedSourceCount)} {t('feedMergedSources')}
                    </span>
                  </div>
                  <h3 className="font-editorial text-base font-bold">{st.headline}</h3>
                  <p className="mt-1 text-xs text-[var(--text-secondary)]">{st.importance.criteria[0]}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* 2. Story Graph View */}
      {subTab === 'graph' && (
        <div className="space-y-4" data-testid="explore-graph-view">
          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-3 text-xs text-[var(--text-secondary)]">
            {t('graphHint')}
          </div>
          <div className="grid gap-4 lg:grid-cols-12">
            <div className="h-[460px] overflow-hidden rounded-3xl border border-[var(--border-subtle)] bg-[#0b101b] lg:col-span-8">
              <ReactFlow
                nodes={graphNodes}
                edges={graphEdges}
                fitView
                onNodeClick={(_ev, node) => {
                  const meta = node.data?.meta as {
                    label: string;
                    detail?: string;
                    storyId?: string;
                  };
                  if (meta) setSelectedGraphInfo(meta);
                }}
              >
                <Background />
                <Controls />
              </ReactFlow>
            </div>

            <div className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 lg:col-span-4">
              <h3 className="font-editorial text-lg font-bold">Node Details</h3>
              {selectedGraphInfo ? (
                <div className="mt-3 space-y-3 text-sm">
                  <div className="font-semibold text-[var(--text-primary)]">{selectedGraphInfo.label}</div>
                  {selectedGraphInfo.detail && (
                    <p className="text-xs text-[var(--text-secondary)]">{selectedGraphInfo.detail}</p>
                  )}
                  {selectedGraphInfo.storyId && (
                    <button
                      type="button"
                      onClick={() => {
                        const st = stories.find((s) => s.id === selectedGraphInfo.storyId);
                        if (st) onOpenStory(st);
                      }}
                      className="rounded-xl bg-[var(--accent)] px-4 py-2 text-xs font-semibold text-white"
                    >
                      {t('actionReadMore')}
                    </button>
                  )}
                </div>
              ) : (
                <p className="mt-2 text-xs text-[var(--text-secondary)]">{t('graphHint')}</p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* 3. GeoNews Map View */}
      {subTab === 'map' && (
        <div className="space-y-4" data-testid="explore-map-view">
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-3">
            <span className="text-xs text-[var(--text-secondary)]">{t('mapConfirmedNote')}</span>
            <select
              aria-label="Filter map category"
              value={mapCategory}
              onChange={(e) => setMapCategory(e.target.value)}
              className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-1.5 text-xs font-medium"
            >
              <option value="All">{t('feedAllCategories')}</option>
              {NEWS_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div className="grid gap-4 lg:grid-cols-12">
            <div
              ref={mapContainerRef}
              className="h-[420px] w-full overflow-hidden rounded-3xl border border-[var(--border-subtle)] lg:col-span-8"
            />
            <div className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 lg:col-span-4">
              {selectedMarker ? (
                <div className="space-y-3">
                  <div className="inline-flex items-center gap-1.5 rounded-full bg-[var(--accent-soft)] px-2.5 py-0.5 text-xs font-semibold text-[var(--accent)]">
                    <MapPin className="h-3.5 w-3.5" />
                    <span>
                      {selectedMarker.location.city}, {selectedMarker.location.country} (
                      {selectedMarker.location.precision})
                    </span>
                  </div>
                  <h3 className="font-editorial text-lg font-bold">{selectedMarker.headline}</h3>
                  <p className="text-xs leading-relaxed text-[var(--text-secondary)]">{selectedMarker.summary}</p>
                  <div className="text-[11px] text-[var(--text-muted)]">
                    {selectedMarker.publisher} • {formatDate(selectedMarker.publishedAt)}
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      const st = stories.find((s) => s.id === selectedMarker.storyId);
                      if (st) onOpenStory(st);
                    }}
                    className="w-full rounded-xl bg-[var(--accent)] py-2 text-xs font-semibold text-white"
                  >
                    {t('actionReadMore')}
                  </button>
                </div>
              ) : (
                <p className="text-xs text-[var(--text-secondary)]">{t('searchNoResults')}</p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* 4. News-to-Learning View */}
      {subTab === 'learning' && (
        <div className="grid gap-5 lg:grid-cols-12" data-testid="explore-learning-view">
          <div className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 lg:col-span-6">
            <div className="mb-3 flex items-center gap-2">
              <BookOpen className="h-5 w-5 text-[var(--accent)]" />
              <h2 className="font-editorial text-xl font-bold">{t('quizGlossary')}</h2>
            </div>
            <div className="space-y-3">
              {glossaryItems.map((g) => (
                <div
                  key={g.term}
                  className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-3.5"
                >
                  <div className="text-sm font-bold text-[var(--text-primary)]">{g.term}</div>
                  <p className="mt-1 text-xs text-[var(--text-secondary)]">{g.plainExplanation}</p>
                  <p className="mt-1.5 text-[11px] italic text-[var(--accent)]">{g.beginnerAnalogy}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 lg:col-span-6">
            <h2 className="font-editorial mb-3 text-xl font-bold">{t('quizTitle')}</h2>
            <div className="mb-4 flex flex-wrap gap-2">
              <select
                value={quizDifficulty}
                onChange={(e) => setQuizDifficulty(e.target.value as 'beginner' | 'advanced')}
                className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-1.5 text-xs font-medium"
              >
                <option value="beginner">{t('onboardingBeginner')}</option>
                <option value="advanced">{t('onboardingAdvanced')}</option>
              </select>

              <select
                value={quizLang}
                onChange={(e) => setQuizLang(e.target.value as LocaleCode)}
                className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-1.5 text-xs font-medium"
              >
                {allLocales.map((l) => (
                  <option key={l.code} value={l.code} className="bg-[var(--bg-surface)]">
                    {l.nativeName}
                  </option>
                ))}
              </select>

              <button
                type="button"
                data-testid="quiz-start-btn"
                onClick={handleStartQuiz}
                className="rounded-xl bg-[var(--accent)] px-4 py-1.5 text-xs font-semibold text-white"
              >
                {t('quizStart')}
              </button>
            </div>

            {questions.length > 0 && !quizFinished && questions[qIndex] && (
              <div className="space-y-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-4">
                <div className="flex items-center justify-between text-xs text-[var(--text-muted)]">
                  <span>
                    Question {formatNumber(qIndex + 1)} / {formatNumber(questions.length)}
                  </span>
                  <span>{questions[qIndex].sourcePublisher}</span>
                </div>
                <p className="text-sm font-bold text-[var(--text-primary)]">{questions[qIndex].question}</p>

                <div className="space-y-2">
                  {questions[qIndex].options.map((opt, idx) => {
                    const isSelected = selectedOpt === idx;
                    const isCorrect = idx === questions[qIndex].correctIndex;
                    return (
                      <button
                        key={opt}
                        type="button"
                        disabled={checked}
                        onClick={() => setSelectedOpt(idx)}
                        className={`flex w-full items-center justify-between rounded-xl border px-3.5 py-2.5 text-start text-xs font-medium transition ${
                          checked
                            ? isCorrect
                              ? 'border-emerald-500 bg-emerald-500/15 text-emerald-300'
                              : isSelected
                                ? 'border-red-500 bg-red-500/15 text-red-300'
                                : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)]'
                            : isSelected
                              ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--text-primary)]'
                              : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)]'
                        }`}
                      >
                        <span>{opt}</span>
                        {checked && isCorrect && <CheckCircle2 className="h-4 w-4 text-emerald-400" />}
                        {checked && !isCorrect && isSelected && <XCircle className="h-4 w-4 text-red-400" />}
                      </button>
                    );
                  })}
                </div>

                {checked && (
                  <div className="rounded-xl bg-[var(--bg-surface)] p-3 text-xs text-[var(--text-secondary)]">
                    <p>{questions[qIndex].explanation}</p>
                    <a
                      href={questions[qIndex].sourceUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-1.5 inline-flex items-center gap-1 text-[var(--accent)] hover:underline"
                    >
                      <span>{questions[qIndex].sourcePublisher}</span>
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  </div>
                )}

                <div className="flex justify-end gap-2">
                  {!checked ? (
                    <button
                      type="button"
                      disabled={selectedOpt === null}
                      onClick={handleCheckAnswer}
                      className="rounded-xl bg-[var(--accent)] px-4 py-2 text-xs font-semibold text-white disabled:opacity-40"
                    >
                      {t('quizSubmit')}
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={handleNextQuestion}
                      className="rounded-xl bg-[var(--accent)] px-4 py-2 text-xs font-semibold text-white"
                    >
                      {t('quizNext')}
                    </button>
                  )}
                </div>
              </div>
            )}

            {quizFinished && (
              <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-5 text-center">
                <div className="text-xs font-semibold uppercase tracking-wider text-emerald-300">{t('quizScore')}</div>
                <div className="mt-1 text-3xl font-bold">
                  {formatNumber(score)} / {formatNumber(questions.length)}
                </div>
                <button
                  type="button"
                  onClick={handleStartQuiz}
                  className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-[var(--accent)] px-4 py-2 text-xs font-semibold text-white"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>{t('actionRetry')}</span>
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  );
};
