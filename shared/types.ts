export type NavDestination = 'home' | 'explore' | 'agent' | 'saved' | 'profile';

export type NewsCategory =
  | 'Technology'
  | 'India'
  | 'World'
  | 'Business'
  | 'Science'
  | 'Sports'
  | 'Politics'
  | 'Environment'
  | 'Startups'
  | 'Entertainment';

export const NEWS_CATEGORIES: NewsCategory[] = [
  'Technology',
  'India',
  'World',
  'Business',
  'Science',
  'Sports',
  'Politics',
  'Environment',
  'Startups',
  'Entertainment',
];

export type LocaleCode =
  | 'en'
  | 'hi'
  | 'hi-Latn'
  | 'bn'
  | 'ta'
  | 'te'
  | 'mr'
  | 'gu'
  | 'pa'
  | 'ur'
  | 'kn'
  | 'ml'
  | 'or'
  | 'as'
  | 'es'
  | 'fr'
  | 'de'
  | 'pt'
  | 'ar'
  | 'zh'
  | 'ja'
  | 'ko';

export interface LanguageState {
  interfaceLanguage: LocaleCode;
  articleLanguage: LocaleCode;
  requestedTranslationLanguage: LocaleCode;
  conversationLanguage: LocaleCode;
}

export interface SourceReport {
  id: string;
  publisher: string;
  publisherType: 'wire' | 'policy' | 'tech' | 'regional' | 'global' | 'fictional-demo';
  headline: string;
  angle: string;
  emphasis: string;
  claims: string[];
  publishedAt: string;
  url: string;
  isDemoSource: boolean;
}

export interface TimelineEntry {
  id: string;
  timestamp: string;
  phase: 'first-report' | 'context' | 'official' | 'update' | 'correction';
  title: string;
  detail: string;
  sourcePublisher: string;
  sourceUrl: string;
}

export interface ClaimEntry {
  id: string;
  claim: string;
  sourcePublisher: string;
  status:
    | 'verified'
    | 'supported'
    | 'disputed'
    | 'unverified'
    | 'corrected'
    | 'outdated';
  evidenceNote: string;
  updatedAt: string;
}

export interface RippleImpactItem {
  group: 'students' | 'businesses' | 'society';
  confirmedConsequences: string[];
  potentialImplications: string[];
  reasoning: string;
  citations: string[];
}

export interface GlossaryTerm {
  term: string;
  plainExplanation: string;
  beginnerAnalogy: string;
  sourceStoryId: string;
}

export interface StoryTranslationPayload {
  headline: string;
  summary: string;
  deepOverview: string;
  keyTakeaways: string[];
  unknowns: string[];
  isAiTranslated: boolean;
  provider: 'gemini' | 'demo-curated' | 'demo-engine';
}

export interface NewsLocation {
  country: string;
  city: string;
  lat: number;
  lng: number;
  precision: 'city' | 'country';
  confirmed: boolean;
}

export interface ImportanceSignal {
  score: number;
  tier: 'critical' | 'high' | 'notable';
  criteria: string[];
}

export interface NewsStory {
  publisherBodyAvailable?: boolean;
  id: string;
  clusterId: string;
  headline: string;
  summary: string;
  deepOverview: string;
  keyTakeaways: string[];
  category: NewsCategory;
  tags: string[];
  imageUrl: string;
  publisher: string;
  originalLanguage: LocaleCode;
  publishedAt: string;
  url: string;
  isDemoData: boolean;
  importance: ImportanceSignal;
  location: NewsLocation;
  mergedSourceCount: number;
  sources: SourceReport[];
  sharedFacts: string[];
  differingPerspectives: string[];
  unknowns: string[];
  timeline: TimelineEntry[];
  claims: ClaimEntry[];
  rippleEffect: RippleImpactItem[];
  glossary: GlossaryTerm[];
  relatedStoryIds: string[];
  translations: Partial<Record<LocaleCode, StoryTranslationPayload>>;
}

export interface BriefingSegment {
  id: string;
  storyId: string;
  storyHeadline: string;
  publisher: string;
  url: string;
  speakerText: string;
  estimatedSeconds: number;
}

export interface AudioBriefing {
  id: string;
  title: string;
  format: 'morning' | 'evening' | 'custom';
  language: LocaleCode;
  targetMinutes: number;
  topics: NewsCategory[];
  segments: BriefingSegment[];
  sources: Array<{ storyId: string; publisher: string; headline: string; url: string }>;
  generatedAt: string;
  mode: 'gemini' | 'demo';
}

export interface AgentCitation {
  storyId: string;
  headline: string;
  publisher: string;
  url: string;
  snippet?: string;
}

export type AgentActionType =
  | 'navigate_app'
  | 'filter_category'
  | 'save_story'
  | 'remove_bookmark'
  | 'open_story'
  | 'open_perspective_radar'
  | 'open_event_dna'
  | 'open_ripple_effect'
  | 'start_briefing'
  | 'switch_conversation_language';

export interface AgentAction {
  type: AgentActionType;
  label: string;
  payload: Record<string, unknown>;
}

export interface PendingConfirmation {
  id: string;
  prompt: string;
  action: AgentAction;
}

export type RegionMode = 'india' | 'global';

export interface AgentChatResponse {
  reply: string;
  detectedInputLanguage: LocaleCode;
  responseLanguage: LocaleCode;
  referencedStoryId?: string;
  citations: AgentCitation[];
  unknowns?: string[];
  actions: AgentAction[];
  pendingConfirmation?: PendingConfirmation;
  briefing?: AudioBriefing;
  conciseMode?: boolean;
  searchTopic?: string;
  searchUrl?: string;
  mode: 'gemini' | 'demo' | 'search';
  interactionId?: string;
}

export interface QuizQuestion {
  id: string;
  storyId: string;
  sourcePublisher: string;
  sourceUrl: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  difficulty: 'beginner' | 'advanced';
}

export interface UserPreferences {
  userId: string;
  onboardingCompleted: boolean;
  regionMode: RegionMode;
  interfaceLanguage: LocaleCode;
  preferredTranslationLanguage: LocaleCode;
  preferredConversationLanguage: LocaleCode;
  theme: 'dark' | 'light';
  interests: NewsCategory[];
  mutedTopics: string[];
  followedTopics: string[];
  briefingFormat: 'morning' | 'evening';
  briefingDurationMinutes: 1 | 3 | 5;
  preferredVoiceURI: string;
  speechRate: number;
  explanationLevel: 'beginner' | 'advanced';
  highContrast: boolean;
  fontScale: 'normal' | 'large';
  simplifiedMode: boolean;
  notificationsEnabled: boolean;
  alertFrequency: 'important' | 'daily' | 'off';
}

export interface ProviderCapabilities {
  ai: {
    active: 'gemini' | 'demo';
    model: string;
    configured: boolean;
  };
  news: {
    active: 'wire' | 'gnews' | 'newsapi' | 'newsdata' | 'worldnews' | 'demo';
    configured: boolean;
    wireFeedsActive?: string[];
  };
  database: {
    active: 'mongodb' | 'local-fallback';
    connected: boolean;
  };
  speech: {
    stt: 'browser-web-speech' | 'wispr-flow+web-speech';
    tts: 'browser-web-speech';
    wisprFlowCompatible: boolean;
    wisprFlowApiConfigured: boolean;
    wisprFlowMode: 'api+desktop' | 'desktop-dictation';
  };
}
