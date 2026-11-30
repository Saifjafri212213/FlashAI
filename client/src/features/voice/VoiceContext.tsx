import { fetchStory } from '../../shared/api';
import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import type {
  AgentAction,
  AgentCitation,
  AudioBriefing,
  LocaleCode,
  NewsCategory,
  NewsStory,
  PendingConfirmation,
} from '@shared/types';
import { useI18n } from '../../i18n/I18nProvider';
import {
  executeAgentAction,
  generateBriefing,
  sendAgentChat,
  transcribeWithWisprFlow,
  warmupWisprFlow,
} from '../../shared/api';
import {
  FlashSpeechController,
  WakeWordListener,
  buildWakeReply,
  getInstalledVoicesForLocale,
  hasVoicesForLocale,
  isSpeechRecognitionSupported,
  playWakeChime,
  prepareWakeAudio,
  splitSpeechText,
  type SpeechStatus,
} from './speechEngine';
import { WisprMicRecorder } from './wisprEngine';

export interface ConversationTurn {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  language: LocaleCode;
  citations?: AgentCitation[];
  unknowns?: string[];
  actions?: AgentAction[];
  referencedStoryId?: string;
  searchTopic?: string;
  searchUrl?: string;
}

export type WakeStandbyState = 'off' | 'standby' | 'woken' | 'mic_blocked';
export type WisprFlowState = 'idle' | 'dictate_ready' | 'recording' | 'transcribing';

interface VoiceContextValue {
  speechStatus: SpeechStatus;
  wakeStandbyEnabled: boolean;
  wakeState: WakeStandbyState;
  wisprApiConfigured: boolean;
  wisprState: WisprFlowState;
  setWisprState: (s: WisprFlowState) => void;
  wisprAutoSend: boolean;
  setWisprAutoSend: (enabled: boolean) => void;
  hudOpen: boolean;
  setHudOpen: (open: boolean) => void;
  isThinking: boolean;
  inputText: string;
  setInputText: (text: string) => void;
  micBlockedReason: string | null;
  playbackError: boolean;
  rate: number;
  setRate: (r: number) => void;
  voiceURI: string;
  setVoiceURI: (uri: string) => void;
  voices: SpeechSynthesisVoice[];
  hasMatchingVoice: boolean;
  subtitleText: string;
  turns: ConversationTurn[];
  clearTurns: () => void;
  pendingConfirm: PendingConfirmation | null;
  setPendingConfirm: (c: PendingConfirmation | null) => void;
  selectedStory: NewsStory | null;
  setSelectedStory: (story: NewsStory | null) => void;
  selectStoryAndSpeak: (
    story: NewsStory | null,
    options?: { conciseMode?: boolean; openHud?: boolean }
  ) => Promise<void>;
  activeBriefing: AudioBriefing | null;
  activeSegmentIndex: number;
  playbackMode: 'none' | 'agent' | 'briefing';
  generatingBriefing: boolean;
  toggleWakeStandby: () => Promise<void>;
  toggleMicCapture: () => Promise<void>;
  conversationOpen: boolean;
  askFollowup: () => void;
  endConversation: () => void;
  toggleWisprCapture: (
    focusTarget?: HTMLTextAreaElement | HTMLInputElement | null,
    options?: { conciseMode?: boolean; openHud?: boolean }
  ) => Promise<void>;
  sendMessage: (
    overrideMessage?: string,
    options?: {
      conciseMode?: boolean;
      openHud?: boolean;
      targetStory?: NewsStory;
      lockSelectedStory?: boolean;
      preferredLanguage?: LocaleCode;
    }
  ) => Promise<void>;
  confirmPendingAction: () => Promise<void>;
  speakText: (text: string, lang: LocaleCode, mode?: 'agent' | 'card') => void;
  pauseSpeech: () => void;
  resumeSpeech: () => void;
  stopSpeech: () => void;
  buildBriefing: (params: {
    topics: NewsCategory[];
    format: 'morning' | 'evening';
    language: LocaleCode;
    durationMinutes: number;
  }) => Promise<void>;
  playActiveBriefing: () => void;
  interruptBriefingToAsk: () => void;
}

const VoiceContext = createContext<VoiceContextValue | null>(null);

export const VoiceProvider: React.FC<{
  stories: NewsStory[];
  onExecuteAppAction: (action: AgentAction) => void;
  defaultSpeechRate?: number;
  defaultVoiceURI?: string;
  wisprApiConfigured?: boolean;
  children: React.ReactNode;
}> = ({
  stories,
  onExecuteAppAction,
  defaultSpeechRate = 1,
  defaultVoiceURI = '',
  wisprApiConfigured = false,
  children,
}) => {
  const { languageState, setConversationLanguage, t } = useI18n();
  const [speechStatus, setSpeechStatus] = useState<SpeechStatus>('idle');
  const [wakeStandbyEnabled, setWakeStandbyEnabled] = useState(false);
  const [wakeState, setWakeState] = useState<WakeStandbyState>('off');
  const [wisprState, setWisprState] = useState<WisprFlowState>('idle');
  const [wisprAutoSend, setWisprAutoSend] = useState(true);
  const [hudOpen, setHudOpen] = useState(false);
  const wisprRecorder = useRef<WisprMicRecorder | null>(null);
  const [isThinking, setIsThinking] = useState(false);
  const [inputText, setInputText] = useState('');
  const [playbackError, setPlaybackError] = useState(false);
  const [micBlockedReason, setMicBlockedReason] = useState<string | null>(null);
  const [rate, setRate] = useState<number>(defaultSpeechRate === 1 ? 1.15 : defaultSpeechRate);
  const [voiceURI, setVoiceURI] = useState<string>(defaultVoiceURI);
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [hasMatchingVoice, setHasMatchingVoice] = useState(true);
  const [subtitleText, setSubtitleText] = useState('');
  const [turns, setTurns] = useState<ConversationTurn[]>([]);
  const [pendingConfirm, setPendingConfirm] = useState<PendingConfirmation | null>(null);
  const [selectedStory, setSelectedStory] = useState<NewsStory | null>(null);
  const [interactionId, setInteractionId] = useState<string | undefined>(undefined);
  const [activeBriefing, setActiveBriefing] = useState<AudioBriefing | null>(null);
  const [activeSegmentIndex, setActiveSegmentIndex] = useState(-1);
  const [playbackMode, setPlaybackMode] = useState<'none' | 'agent' | 'briefing'>('none');
  const [generatingBriefing, setGeneratingBriefing] = useState(false);

  const speechCtrl = useRef<FlashSpeechController | null>(null);
  const [conversationOpen, setConversationOpen] = useState(false);
  const sessionOpen = useRef(false);
  const sessionVersion = useRef(0);
  const listenAgain = useRef<() => void>(() => {});
  const questionLocaleRef = useRef<LocaleCode | null>(null);
  const requestInFlight = useRef(false);
  const endConversation = useCallback(() => {
    if (!sessionOpen.current) return;
    sessionOpen.current = false;
    questionLocaleRef.current = null;
    sessionVersion.current++;
    setConversationOpen(false);
    speechCtrl.current?.stopListening();
    speechCtrl.current?.stopSpeaking();
  }, []);
  const wakeListener = useRef<WakeWordListener | null>(null);
  const currentSettings = useRef({ language: languageState.conversationLanguage, t, rate, voiceURI });
  currentSettings.current = { language: languageState.conversationLanguage, t, rate, voiceURI };
  const wakeStandbyRef = useRef(false);
  const sendMessageRef = useRef<
    ((override?: string, opts?: { conciseMode?: boolean; openHud?: boolean }) => Promise<void>) | null
  >(null);

  useEffect(() => {
    wakeStandbyRef.current = wakeStandbyEnabled;
  }, [wakeStandbyEnabled]);

  useEffect(() => {
    const ctrl = new FlashSpeechController();
    ctrl.onPlaybackError = () => { setPlaybackError(true); endConversation(); };
    ctrl.onPlaybackComplete = () => {
      if (sessionOpen.current && !requestInFlight.current) listenAgain.current();
    };
    ctrl.onStatusChange = (st) => {
      setSpeechStatus(st);
      if (st === 'speaking') setPlaybackError(false);
      if (st === 'speaking' || st === 'listening') {
        wakeListener.current?.pause();
      } else if (st === 'idle') {
        setSubtitleText('');
        if (!sessionOpen.current && wakeStandbyRef.current) {
          wakeListener.current?.resume(currentSettings.current.language);
          setWakeState('standby');
        }
      }
    };
    ctrl.onSegmentChange = (idx, seg) => {
      setActiveSegmentIndex(idx);
      setSubtitleText(seg ? seg.text : '');
    };
    speechCtrl.current = ctrl;

    const wl = new WakeWordListener();
    wl.onWake = (trailingQuery) => {
      if (requestInFlight.current || sessionOpen.current) {
        wl.resume(currentSettings.current.language);
        return;
      }
      sessionOpen.current = true;
      setConversationOpen(true);
      ctrl.stopSpeaking();
      setWakeState('woken');
      setHudOpen(true);
      if (trailingQuery.trim()) {
        questionLocaleRef.current = null;
        playWakeChime();
        void sendMessageRef.current?.(trailingQuery.trim(), { conciseMode: true, openHud: true });
      } else {
        const { language, rate, voiceURI } = currentSettings.current;
        const wakeReply = buildWakeReply(wl.getLastWakeTranscript(), language);
        questionLocaleRef.current = wakeReply.locale;
        setPlaybackMode('agent');
        setTurns((prev) => [
          ...prev,
          {
            id: `wake-${Date.now()}`,
            role: 'assistant',
            text: wakeReply.text,
            language: wakeReply.locale,
          },
        ]);
        // Playback completion starts the question microphone, avoiding feedback from our own greeting.
        ctrl.speakSegments({
          segments: [{ text: wakeReply.text }],
          locale: wakeReply.locale,
          rate,
          voiceURI,
          chimeOnFailure: true,
        });
      }
    };
    wl.onError = (reason) => {
      wakeStandbyRef.current = false;
      setWakeStandbyEnabled(false);
      setWakeState('mic_blocked');
      setMicBlockedReason(reason === 'failed'
        ? 'Browser speech recognition stopped responding. Turn Wake Mic on again or use the Mac companion.'
        : currentSettings.current.t('agentMicUnavailable'));
      setHudOpen(true);
    };
    wakeListener.current = wl;

    return () => {
      wl.stop();
      ctrl.stopListening();
      ctrl.stopSpeaking();
    };
  }, []);

  // Dedicated voice-refresh effect: fires when conversationLanguage changes
  // and also on initial voices list load. Clears voiceURI when old voice
  // doesn't match the new language.
  useEffect(() => {
    const refreshVoices = () => {
      const lang = languageState.conversationLanguage;
      const list = getInstalledVoicesForLocale(lang);
      setVoices(list);
      setHasMatchingVoice(hasVoicesForLocale(lang));
      // Auto-clear voiceURI if the previously selected voice doesn't match the new language
      setVoiceURI((prev) => {
        if (!prev) return prev;
        const stillValid = list.some((v) => v.voiceURI === prev);
        return stillValid ? prev : '';
      });
    };
    refreshVoices();
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.onvoiceschanged = refreshVoices;
    }
    return () => {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.onvoiceschanged = null;
      }
    };
  }, [languageState.conversationLanguage]);

  // Global keyboard shortcut: Cmd/Ctrl + K opens Voice Mini-HUD
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setHudOpen((o) => !o);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const speakText = useCallback(
    (text: string, lang: LocaleCode, mode: 'agent' | 'card' = 'agent') => {
      setPlaybackError(false);
      setPlaybackMode(mode === 'card' ? 'none' : 'agent');
      const sentences = splitSpeechText(text);
      speechCtrl.current?.speakSegments({
        segments: (sentences.length > 0 ? sentences : [text]).map((s, idx) => ({
          id: `utt-${idx}`,
          text: s,
        })),
        locale: lang,
        rate,
        voiceURI,
      });
    },
    [rate, voiceURI]
  );

  const sendMessage = useCallback(
    async (
      overrideMessage?: string,
      options?: {
        conciseMode?: boolean;
        openHud?: boolean;
        targetStory?: NewsStory;
        lockSelectedStory?: boolean;
        preferredLanguage?: LocaleCode;
      }
    ) => {
      const msg = (overrideMessage ?? inputText).trim();
      if (!msg || requestInFlight.current) return;
      requestInFlight.current = true;
      const version = sessionVersion.current;

      const activeStory = options?.targetStory ?? selectedStory;
      const turnLang = options?.preferredLanguage ?? languageState.conversationLanguage;

      speechCtrl.current?.stopSpeaking();
      setWisprState('idle');
      setInputText('');
      setPendingConfirm(null);
      if (options?.openHud) setHudOpen(true);

      const userTurn: ConversationTurn = {
        id: `u-${Date.now()}`,
        role: 'user',
        text: msg,
        language: turnLang,
        referencedStoryId: activeStory?.id,
      };
      setTurns((prev) => [...prev, userTurn]);
      setIsThinking(true);

      try {
        let spokenLead = '';
        const response = await sendAgentChat({
          message: msg,
          selectedStoryId: activeStory?.id,
          lockSelectedStory: options?.lockSelectedStory,
          preferredLanguage: options?.preferredLanguage,
          conversationLanguage: turnLang,
          previousInteractionId: interactionId,
          conciseMode: options?.conciseMode,
          history: turns.slice(-6).map((tr) => ({
            role: tr.role,
            text: tr.text,
            storyId: tr.referencedStoryId,
            searchTopic: tr.searchTopic,
            citationIds: tr.citations?.map(c => c.storyId),
          })),
        }, (text, language) => {
          if (version !== sessionVersion.current) return;
          spokenLead = text;
          // Keep the publication date in the transcript and open the spoken reply with the headline.
          const headline = text.replace(/^[^\n]+ · \d{4}-\d{2}-\d{2}\n/, '');
          speakText(headline, language);
        });

        if (version !== sessionVersion.current) return;
        if (response.interactionId) setInteractionId(response.interactionId);
        setConversationLanguage(response.responseLanguage);

        if (response.mode === 'search') setSelectedStory(null);
        if (response.referencedStoryId) {
          const found = stories.find((s) => s.id === response.referencedStoryId);
          if (found) setSelectedStory(found);
          else {
            void fetchStory(response.referencedStoryId, AbortSignal.timeout(5000)).then(archived => {
              if (version === sessionVersion.current) setSelectedStory(archived.story);
            }).catch(() => {});

          }
        }

        if (response.briefing) {
          setActiveBriefing(response.briefing);
          setActiveSegmentIndex(-1);
        }

        for (const action of response.actions) {
          if (action.type !== 'start_briefing') {
            onExecuteAppAction(action);
          }
        }

        if (response.pendingConfirmation) {
          setPendingConfirm(response.pendingConfirmation);
        }

        const assistantTurn: ConversationTurn = {
          id: `a-${Date.now()}`,
          role: 'assistant',
          text: response.reply,
          language: response.responseLanguage,
          citations: response.citations,
          unknowns: response.unknowns,
          actions: response.actions,
          referencedStoryId: response.referencedStoryId,
          searchTopic: response.searchTopic,
          searchUrl: response.searchUrl,
        };
        setTurns((prev) => [...prev, assistantTurn]);

        if (response.briefing) endConversation();
        if (!response.briefing) {
          const continuing = !!spokenLead && response.reply.startsWith(spokenLead);
          const remaining = continuing ? response.reply.slice(spokenLead.length).trim() : response.reply;
          if (remaining && !(continuing && speechCtrl.current?.appendReply(remaining))) {
            speakText(remaining, response.responseLanguage, 'agent');
          }
        }
      } catch {
        endConversation();
        setTurns((prev) => [
          ...prev,
          {
            id: `err-${Date.now()}`,
            role: 'assistant',
            text: t('errorGeneric'),
            language: languageState.conversationLanguage,
          },
        ]);
      } finally {
        requestInFlight.current = false;
        setIsThinking(false);
        // A streamed reply can finish speaking before the request completes.
        if (version === sessionVersion.current && sessionOpen.current && speechCtrl.current?.getCurrentIndex() === -1) {
          listenAgain.current();
        }
      }
    },
    [
      inputText,
      isThinking,
      languageState.conversationLanguage,
      selectedStory,
      interactionId,
      turns,
      stories,
      setConversationLanguage,
      onExecuteAppAction,
      speakText,
      t,
    ]
  );

  const selectStoryAndSpeak = useCallback(
    async (
      story: NewsStory | null,
      options?: { conciseMode?: boolean; openHud?: boolean }
    ) => {
      speechCtrl.current?.stopSpeaking();
      setSelectedStory(story);
      if (!story) return;

      const convLang = languageState.conversationLanguage;
      const prompt =
        convLang === 'hi'
          ? `इस खबर के मुख्य तथ्य खोजो और सरल शब्दों में बताओ: "${story.headline}"`
          : convLang === 'hi-Latn'
            ? `Is khabar ke main facts dhoondh kar simple shabdon mein samjhao: "${story.headline}"`
            : `Find key details and explain this story: "${story.headline}"`;

      await sendMessage(prompt, {
        targetStory: story,
        lockSelectedStory: true,
        preferredLanguage: convLang,
        conciseMode: options?.conciseMode,
        openHud: options?.openHud,
      });
    },
    [languageState.conversationLanguage, sendMessage]
  );

  useEffect(() => {
    sendMessageRef.current = sendMessage;
  }, [sendMessage]);

  const toggleWakeStandby = useCallback(async () => {
    if (wakeStandbyEnabled) {
      wakeStandbyRef.current = false;
      endConversation();
      wakeListener.current?.stop();
      setWakeStandbyEnabled(false);
      setWakeState('off');
      return;
    }

    setMicBlockedReason(null);
    if (!isSpeechRecognitionSupported()) {
      setMicBlockedReason(t('agentMicUnavailable'));
      setWakeState('mic_blocked');
      setHudOpen(true);
      return;
    }

    prepareWakeAudio();

    const started = wakeListener.current?.start(languageState.conversationLanguage);
    if (started) {
      wakeStandbyRef.current = true;
      setWakeStandbyEnabled(true);
      setWakeState('standby');
    } else {
      setMicBlockedReason(t('agentMicUnavailable'));
      setWakeState('mic_blocked');
      setHudOpen(true);
    }
  }, [wakeStandbyEnabled, languageState.conversationLanguage, t]);

  listenAgain.current = () => {
    if (!sessionOpen.current) return;
    let submitted = false;
    wakeListener.current?.pause();
    speechCtrl.current?.startListening({
      locale: questionLocaleRef.current ?? currentSettings.current.language,
      onTranscript: (transcript, isFinal) => {
        setInputText(transcript);
        if (isFinal && transcript.trim()) {
          submitted = true;
          questionLocaleRef.current = null;
          void sendMessageRef.current?.(transcript.trim(), { conciseMode: hudOpen });
        }
      },
      onError: (_reason, detail) => {
        if (detail !== 'no-speech') setMicBlockedReason(t('agentMicUnavailable'));
        endConversation();
      },
      onEnd: () => { if (!submitted) endConversation(); },
    });
  };

  const toggleMicCapture = useCallback(async () => {
    if (sessionOpen.current) { endConversation(); return; }
    if (requestInFlight.current) return;
    questionLocaleRef.current = null;
    setMicBlockedReason(null);
    if (!isSpeechRecognitionSupported()) {
      setMicBlockedReason(t('agentMicUnavailable'));
      return;
    }
    sessionOpen.current = true;
    setConversationOpen(true);
    listenAgain.current();
  }, [endConversation, t]);

  const toggleWisprCapture = useCallback(
    async (
      focusTarget?: HTMLTextAreaElement | HTMLInputElement | null,
      options?: { conciseMode?: boolean; openHud?: boolean }
    ) => {
      speechCtrl.current?.stopSpeaking();
      speechCtrl.current?.stopListening();
      wakeListener.current?.pause();
      setMicBlockedReason(null);

      if (!wisprApiConfigured) {
        if (wisprState === 'dictate_ready') {
          setWisprState('idle');
          return;
        }
        setWisprState('dictate_ready');
        focusTarget?.focus();
        return;
      }

      if (wisprState === 'recording') {
        setWisprState('transcribing');
        try {
          const rec = wisprRecorder.current;
          if (!rec) {
            setWisprState('idle');
            return;
          }
          const wavBase64 = await rec.stopAndEncode16kWav();
          const dictionaryContext = Array.from(
            new Set(
              stories
                .slice(0, 5)
                .flatMap((s) => [s.publisher, ...s.tags])
                .slice(0, 12)
            )
          );
          const result = await transcribeWithWisprFlow({
            audioBase64: wavBase64,
            language: languageState.conversationLanguage,
            dictionaryContext,
          });
          setWisprState('idle');
          if (result.text.trim()) {
            setInputText(result.text.trim());
            await sendMessageRef.current?.(result.text.trim(), options);
          }
        } catch (err) {
          wisprRecorder.current?.cleanup();
          setWisprState('idle');
          setMicBlockedReason(
            err instanceof Error ? err.message : t('agentMicUnavailable')
          );
        }
        return;
      }

      void warmupWisprFlow().catch(() => {});
      try {
        const rec = new WisprMicRecorder();
        wisprRecorder.current = rec;
        await rec.start();
        setWisprState('recording');
      } catch {
        // Fallback smoothly to Wispr Flow Desktop dictation if browser audio capture is unavailable
        wisprRecorder.current?.cleanup();
        setWisprState('dictate_ready');
        focusTarget?.focus();
      }
    },
    [wisprApiConfigured, wisprState, stories, languageState.conversationLanguage, t]
  );

  const confirmPendingAction = useCallback(async () => {
    if (!pendingConfirm) return;
    const action = pendingConfirm.action;
    setPendingConfirm(null);
    await executeAgentAction(action.type, action.payload);
    onExecuteAppAction(action);
    setTurns((prev) => [
      ...prev,
      {
        id: `conf-${Date.now()}`,
        role: 'assistant',
        text: `Confirmed: ${action.label}.`,
        language: languageState.conversationLanguage,
      },
    ]);
  }, [pendingConfirm, onExecuteAppAction, languageState.conversationLanguage]);

  const buildBriefing = useCallback(
    async (params: {
      topics: NewsCategory[];
      format: 'morning' | 'evening';
      language: LocaleCode;
      durationMinutes: number;
    }) => {
      setGeneratingBriefing(true);
      try {
        const res = await generateBriefing(params);
        setActiveBriefing(res.briefing);
        setActiveSegmentIndex(-1);
      } finally {
        setGeneratingBriefing(false);
      }
    },
    []
  );

  const playActiveBriefing = useCallback(() => {
    if (!activeBriefing) return;
    if (playbackMode === 'briefing' && speechStatus === 'paused') {
      speechCtrl.current?.resumeSpeaking();
      return;
    }
    setPlaybackMode('briefing');
    speechCtrl.current?.speakSegments({
      segments: activeBriefing.segments.map((s) => ({
        id: s.id,
        storyId: s.storyId,
        text: s.speakerText,
      })),
      locale: activeBriefing.language,
      rate,
      voiceURI,
    });
  }, [activeBriefing, playbackMode, speechStatus, rate, voiceURI]);

  const interruptBriefingToAsk = useCallback(() => {
    if (!activeBriefing) return;
    const idx = Math.max(0, activeSegmentIndex);
    const currentSeg = activeBriefing.segments[idx] || activeBriefing.segments[0];
    speechCtrl.current?.pauseSpeaking();
    if (currentSeg) {
      const found = stories.find((s) => s.id === currentSeg.storyId);
      if (found) setSelectedStory(found);
      setInputText(`Tell me more about "${currentSeg.storyHeadline}"`);
    }
  }, [activeBriefing, activeSegmentIndex, stories]);

  return (
    <VoiceContext.Provider
      value={{
        speechStatus,
        wakeStandbyEnabled,
        wakeState,
        wisprApiConfigured,
        wisprState,
        setWisprState,
        wisprAutoSend,
        setWisprAutoSend,
        hudOpen,
        setHudOpen,
        isThinking,
        inputText,
        setInputText,
        micBlockedReason,
        playbackError,
        rate,
        setRate,
        voiceURI,
        setVoiceURI,
        voices,
        hasMatchingVoice,
        subtitleText,
        turns,
        clearTurns: () => setTurns([]),
        pendingConfirm,
        setPendingConfirm,
        selectedStory,
        setSelectedStory,
        selectStoryAndSpeak,
        activeBriefing,
        activeSegmentIndex,
        playbackMode,
        generatingBriefing,
        toggleWakeStandby,
        toggleMicCapture,
        conversationOpen, endConversation,
        askFollowup: () => { if (sessionOpen.current && !requestInFlight.current) listenAgain.current(); },
        toggleWisprCapture,
        sendMessage,
        confirmPendingAction,
        speakText,
        pauseSpeech: () => speechCtrl.current?.pauseSpeaking(),
        resumeSpeech: () => speechCtrl.current?.resumeSpeaking(),
        stopSpeech: () => { endConversation(); speechCtrl.current?.stopSpeaking(); },
        buildBriefing,
        playActiveBriefing,
        interruptBriefingToAsk,
      }}
    >
      {children}
    </VoiceContext.Provider>
  );
};

export function useVoice(): VoiceContextValue {
  const ctx = useContext(VoiceContext);
  if (!ctx) throw new Error('useVoice must be used inside VoiceProvider');
  return ctx;
}
