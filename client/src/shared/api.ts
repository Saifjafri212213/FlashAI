import { recordLatency } from './latency';
import type {
  AgentActionType,
  AgentChatResponse,
  AudioBriefing,
  LocaleCode,
  NewsCategory,
  NewsStory,
  ProviderCapabilities,
  QuizQuestion,
  StoryTranslationPayload,
  UserPreferences,
} from '@shared/types';

export function apiUrl(path: string): string {
  const base = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/$/, '');
  return `${base}${path}`;
}

function getDeviceUserId(): string {
  if (typeof window === 'undefined') return 'default-user';
  let id = localStorage.getItem('flashai.userId');
  if (!id) {
    id = `reader-${Math.random().toString(36).slice(2, 10)}`;
    localStorage.setItem('flashai.userId', id);
  }
  return id;
}

async function apiRequest<T>(path: string, options: RequestInit = {}): Promise<T> {
  const started = performance.now();
  try {
    const res = await fetch(apiUrl(path), {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        'x-flashai-user': getDeviceUserId(),
        ...(options.headers || {}),
      },
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      const err = new Error((data && (data.reason || data.error)) || `HTTP ${res.status}`);
      (err as Error & { payload?: unknown; status?: number }).payload = data;
      (err as Error & { payload?: unknown; status?: number }).status = res.status;
      throw err;
    }
    return data as T;
  } finally {
    if (path !== '/api/metrics/latency') recordLatency('api', started);
  }
}

export async function fetchCapabilities(): Promise<ProviderCapabilities> {
  const res = await apiRequest<{ capabilities: ProviderCapabilities }>('/api/capabilities');
  return res.capabilities;
}

export async function fetchBootstrap(region?: 'india' | 'global'): Promise<{
  capabilities: ProviderCapabilities;
  preferences: UserPreferences;
  bookmarks: Array<{ userId: string; storyId: string; storySnapshot: NewsStory; savedAt: string }>;
  news: {
    provider: string;
    regionMode?: 'india' | 'global';
    wireFeedsActive?: string[];
    count: number;
    stories: NewsStory[];
  };
}> {
  const qs = region ? `?region=${encodeURIComponent(region)}` : '';
  return apiRequest(`/api/bootstrap${qs}`);
}

export async function fetchNews(params: {
  category?: string;
  q?: string;
  source?: 'all' | 'wire' | 'demo';
  region?: 'india' | 'global';
  refresh?: boolean;
}): Promise<{
  provider: string;
  regionMode?: 'india' | 'global';
  wireFeedsActive?: string[];
  count: number;
  stories: NewsStory[];
}> {
  const sp = new URLSearchParams();
  if (params.category) sp.set('category', params.category);
  if (params.q) sp.set('q', params.q);
  if (params.source) sp.set('source', params.source);
  if (params.region) sp.set('region', params.region);
  if (params.refresh) sp.set('refresh', 'true');
  const qs = sp.toString();
  return apiRequest(`/api/news${qs ? `?${qs}` : ''}`);
}

export function fetchStory(id: string, signal: AbortSignal) {
  return apiRequest<{ story: NewsStory }>(`/api/news/${encodeURIComponent(id)}`, { signal });
}

export async function fetchWireNews(refresh = false): Promise<{
  provider: string;
  activeFeeds: string[];
  count: number;
  stories: NewsStory[];
}> {
  return apiRequest(`/api/news/wire${refresh ? '?refresh=true' : ''}`);
}

export async function fetchTrending() {
  return apiRequest<{
    provider: string;
    topics: Array<{
      topic: string;
      storyCount: number;
      totalMergedReports: number;
      storyIds: string[];
      basis: string;
    }>;
    topStories: NewsStory[];
  }>('/api/news/trending');
}

export async function fetchNewsGraph(storyId?: string) {
  return apiRequest<{
    provider: string;
    nodes: Array<{
      id: string;
      kind: 'story' | 'topic' | 'location';
      label: string;
      storyId?: string;
      category?: NewsCategory;
      detail?: string;
    }>;
    edges: Array<{
      id: string;
      source: string;
      target: string;
      relation: 'covered-topic' | 'occurred-in' | 'related-story';
    }>;
  }>('/api/ai/graph', {
    method: 'POST',
    body: JSON.stringify({ storyId }),
  });
}

export async function fetchNewsMap(category?: string) {
  const qs = category && category !== 'All' ? `?category=${encodeURIComponent(category)}` : '';
  return apiRequest<{
    provider: string;
    markers: Array<{
      storyId: string;
      headline: string;
      summary: string;
      category: NewsCategory;
      publisher: string;
      publishedAt: string;
      mergedSourceCount: number;
      location: NewsStory['location'];
      url: string;
    }>;
  }>(`/api/news/map${qs}`);
}

type TranslationResult = { failed: boolean; translation: StoryTranslationPayload };
const translationRequests = new Map<string, Promise<TranslationResult>>();
const translationQueue: Array<() => void> = [];
let activeTranslations = 0;
const MAX_TRANSLATIONS = 4;

function runTranslation<T>(work: () => Promise<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    const start = () => {
      activeTranslations++;
      void work().then(resolve, reject).finally(() => {
        activeTranslations--;
        translationQueue.shift()?.();
      });
    };
    if (activeTranslations < MAX_TRANSLATIONS) start();
    else translationQueue.push(start);
  });
}

export function translateReadingDetails(storyId: string, targetLanguage: LocaleCode, signal: AbortSignal) {
  return apiRequest<{ text: Record<string, string>; complete: boolean }>('/api/ai/translate-details', {
    method: 'POST', body: JSON.stringify({ storyId, targetLanguage }), signal,
  });
}

export function translateStory(story: NewsStory, targetLanguage: LocaleCode, simulateError = false): Promise<TranslationResult> {
  const storyId = story.id;
  const preset = story.translations?.[targetLanguage];
  if (preset && !simulateError) {
    return Promise.resolve({ storyId, targetLanguage, failed: false, translation: preset });
  }
  const key = `${storyId}:${targetLanguage}`;
  const existing = !simulateError && translationRequests.get(key);
  if (existing) return existing;
  const request = runTranslation(() => apiRequest<TranslationResult>('/api/ai/translate', {
    method: 'POST',
    body: JSON.stringify({ storyId, targetLanguage, simulateError }),
  }));
  if (!simulateError) {
    translationRequests.set(key, request);
    void request.then(() => {
      window.setTimeout(() => { if (translationRequests.get(key) === request) translationRequests.delete(key); }, 300000);
    }, () => { if (translationRequests.get(key) === request) translationRequests.delete(key); });
  }
  return request;
}

export async function askStoryAI(params: {
  storyId: string;
  question: string;
  targetLanguage?: LocaleCode;
  beginnerFriendly?: boolean;
}) {
  return apiRequest<{
    answer: string;
    language: LocaleCode;
    citations: Array<{ storyId: string; headline: string; publisher: string; url: string }>;
    unknowns: string[];
    mode: 'gemini' | 'demo';
  }>('/api/ai/ask', {
    method: 'POST',
    body: JSON.stringify(params),
  });
}

export async function sendAgentChat(params: {
  message: string;
  selectedStoryId?: string;
  lockSelectedStory?: boolean;
  preferredLanguage?: LocaleCode;
  conversationLanguage?: LocaleCode;
  previousInteractionId?: string;
  conciseMode?: boolean;
  history?: Array<{ role: 'user' | 'assistant'; text: string; storyId?: string; citationIds?: string[]; searchTopic?: string }>;
}, onLead?: (text: string, language: LocaleCode) => void): Promise<AgentChatResponse> {
  const started = performance.now();
  if (!onLead) {
    const reply = await apiRequest<AgentChatResponse>('/api/agent/chat', { method: 'POST', body: JSON.stringify(params) });
    recordLatency('agent-first-reply', started);
    return reply;
  }
  let firstReply = false;
  const markFirstReply = () => { if (!firstReply) { firstReply = true; recordLatency('agent-first-reply', started); } };
  try {
    const response = await fetch(apiUrl('/api/agent/chat'), {
      method: 'POST', body: JSON.stringify(params),
      headers: { Accept: 'application/x-ndjson', 'Content-Type': 'application/json', 'x-flashai-user': getDeviceUserId() },
    });
    if (!response.ok || !response.body) throw new Error('Agent reply unavailable');
    if (!response.headers.get('Content-Type')?.includes('application/x-ndjson')) { const reply = await response.json(); markFirstReply(); return reply; }
    const reader = response.body.pipeThrough(new TextDecoderStream()).getReader();
    let pending = '';
    try {
      while (true) {
        const { value, done } = await reader.read();
        if (done) throw new Error('Incomplete agent reply');
        const lines = (pending + value).split('\n');
        pending = lines.pop() || '';
        for (const line of lines) {
          const event = JSON.parse(line);
          if (event.type === 'lead') { markFirstReply(); onLead(event.text, event.language); }
          if (event.type === 'reply') { markFirstReply(); return event.response; }
        }
      }
    } finally {
      reader.releaseLock();
    }
  } finally { recordLatency('api', started); }
}

export async function executeAgentAction(type: AgentActionType, payload: Record<string, unknown>) {
  return apiRequest<{ ok: boolean; type: AgentActionType; bookmarks?: Array<{ storyId: string }> }>(
    '/api/agent/action',
    {
      method: 'POST',
      body: JSON.stringify({ type, payload }),
    }
  );
}

export async function warmupWisprFlow() {
  return apiRequest<{ ok: boolean; configured: boolean }>('/api/voice/wispr/warmup', {
    method: 'POST',
    body: JSON.stringify({}),
  });
}

export async function transcribeWithWisprFlow(params: {
  audioBase64: string;
  language?: LocaleCode;
  dictionaryContext?: string[];
}) {
  return apiRequest<{
    text: string;
    detectedLanguage?: string;
    provider: 'wispr-flow-api';
  }>('/api/voice/wispr/transcribe', {
    method: 'POST',
    body: JSON.stringify(params),
  });
}

export async function generateBriefing(params: {
  topics: NewsCategory[];
  format: 'morning' | 'evening' | 'custom';
  language: LocaleCode;
  durationMinutes: number;
}): Promise<{ briefing: AudioBriefing }> {
  return apiRequest('/api/briefing/generate', {
    method: 'POST',
    body: JSON.stringify(params),
  });
}

export async function generateQuiz(params: {
  language: LocaleCode;
  difficulty: 'beginner' | 'advanced';
  storyId?: string;
}): Promise<{ questions: QuizQuestion[]; mode: 'gemini' | 'demo' }> {
  return apiRequest('/api/quiz/generate', {
    method: 'POST',
    body: JSON.stringify(params),
  });
}

export async function submitQuizScore(params: {
  score: number;
  total: number;
  language: LocaleCode;
}) {
  return apiRequest('/api/quiz/submit', {
    method: 'POST',
    body: JSON.stringify(params),
  });
}

export async function fetchPreferences(): Promise<UserPreferences> {
  const res = await apiRequest<{ preferences: UserPreferences }>('/api/user/preferences');
  return res.preferences;
}

export async function updatePreferences(patch: Partial<UserPreferences>): Promise<UserPreferences> {
  const res = await apiRequest<{ preferences: UserPreferences }>('/api/user/preferences', {
    method: 'PUT',
    body: JSON.stringify(patch),
  });
  return res.preferences;
}

export async function fetchBookmarks(): Promise<
  Array<{ userId: string; storyId: string; storySnapshot: NewsStory; savedAt: string }>
> {
  const res = await apiRequest<{
    bookmarks: Array<{ userId: string; storyId: string; storySnapshot: NewsStory; savedAt: string }>;
  }>('/api/bookmarks');
  return res.bookmarks;
}

export async function addBookmark(storyId: string) {
  return apiRequest<{
    bookmarks: Array<{ userId: string; storyId: string; storySnapshot: NewsStory; savedAt: string }>;
  }>('/api/bookmarks', {
    method: 'POST',
    body: JSON.stringify({ storyId }),
  });
}

export async function removeBookmark(storyId: string) {
  return apiRequest<{
    bookmarks: Array<{ userId: string; storyId: string; storySnapshot: NewsStory; savedAt: string }>;
  }>(`/api/bookmarks/${encodeURIComponent(storyId)}`, {
    method: 'DELETE',
  });
}

export async function fetchHistory() {
  return apiRequest<{
    history: Array<{
      id: string;
      kind: 'conversation' | 'briefing' | 'quiz' | 'read';
      title: string;
      payload: Record<string, unknown>;
      createdAt: string;
    }>;
  }>('/api/history');
}

export async function clearHistory() {
  return apiRequest<{ ok: boolean }>('/api/history', { method: 'DELETE' });
}

export interface ApiLatencyMetrics {
  completedRequests: number;
  sampleCount: number;
  latencyMs: { average: number | null; p50: number | null; p95: number | null; max: number | null };
  errorRatePercent: number | null;
  providers?: Record<string, { count: number; averageMs: number | null; p95Ms: number | null; errors: number }>;
}
export function fetchApiLatency(signal?: AbortSignal) {
  return apiRequest<ApiLatencyMetrics>('/api/metrics/latency', { signal });
}
