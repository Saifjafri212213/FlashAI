import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import {
  AlertCircle,
  Check,
  ExternalLink,
  Headphones,
  MessageSquarePlus,
  Mic,
  MicOff,
  Pause,
  Play,
  Radio,
  RotateCcw,
  Send,
  Sparkles,
  Square,
  Volume2,
  X,
} from 'lucide-react';
import { NEWS_CATEGORIES, type LocaleCode, type NewsCategory, type NewsStory } from '@shared/types';
import { getLocaleDefinition } from '@shared/locales';
import { useI18n } from '../../i18n/I18nProvider';
import { useVoice } from './VoiceContext';

interface VoiceAgentViewProps {
  stories: NewsStory[];
  defaultBriefingFormat: 'morning' | 'evening';
  defaultBriefingMinutes: 1 | 3 | 5;
}

export const VoiceAgentView: React.FC<VoiceAgentViewProps> = ({
  stories,
  defaultBriefingFormat,
  defaultBriefingMinutes,
}) => {
  const { allLocales, languageState, setConversationLanguage, t } = useI18n();
  const {
    speechStatus,
    wakeStandbyEnabled,
    wakeState,
    wisprApiConfigured,
    wisprState,
    setWisprState,
    wisprAutoSend,
    setWisprAutoSend,
    isThinking,
    inputText,
    setInputText,
    micBlockedReason,
    rate,
    setRate,
    voiceURI,
    setVoiceURI,
    voices,
    subtitleText,
    turns,
    clearTurns,
    pendingConfirm,
    setPendingConfirm,
    selectedStory,
    selectStoryAndSpeak,
    activeBriefing,
    activeSegmentIndex,
    playbackMode,
    generatingBriefing,
    toggleWakeStandby,
    toggleMicCapture,
    conversationOpen, askFollowup,
    toggleWisprCapture,
    sendMessage,
    confirmPendingAction,
    speakText,
    pauseSpeech,
    resumeSpeech,
    stopSpeech,
    buildBriefing,
    playActiveBriefing,
    interruptBriefingToAsk,
    playbackError,
  } = useVoice();

  const [briefingTopics, setBriefingTopics] = useState<NewsCategory[]>(['Technology', 'India']);
  const [briefingFormat, setBriefingFormat] = useState<'morning' | 'evening'>(defaultBriefingFormat);
  const [briefingMinutes, setBriefingMinutes] = useState<number>(defaultBriefingMinutes);
  const [briefingLang, setBriefingLang] = useState<LocaleCode>(languageState.conversationLanguage);
  const segmentRefs = useRef<Record<number, HTMLDivElement | null>>({});
  const transcriptInputRef = useRef<HTMLTextAreaElement | null>(null);
  const isComposingRef = useRef(false);

  useEffect(() => {
    setBriefingLang(languageState.conversationLanguage);
  }, [languageState.conversationLanguage]);

  useEffect(() => {
    if (wisprState !== 'dictate_ready' || !wisprAutoSend || isComposingRef.current || isThinking) {
      return;
    }
    const trimmed = inputText.trim();
    if (trimmed.length < 3) return;
    const timer = window.setTimeout(() => {
      if (!isComposingRef.current && inputText.trim() === trimmed) {
        void sendMessage(trimmed);
      }
    }, 1150);
    return () => window.clearTimeout(timer);
  }, [wisprState, wisprAutoSend, inputText, isThinking, sendMessage]);

  useEffect(() => {
    if (activeSegmentIndex >= 0 && segmentRefs.current[activeSegmentIndex]) {
      segmentRefs.current[activeSegmentIndex]?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  }, [activeSegmentIndex]);

  const statusLabel = isThinking
    ? t('agentStateProcessing')
    : speechStatus === 'listening'
      ? t('agentStateListening')
      : speechStatus === 'speaking'
        ? t('agentStateSpeaking')
        : speechStatus === 'paused'
          ? t('agentStatePaused')
          : wakeState === 'standby'
            ? 'Standby: Say "Hey Flash"'
            : t('agentStateIdle');

  const convDef = getLocaleDefinition(languageState.conversationLanguage);

  return (
    <section className="mx-auto grid w-full max-w-6xl gap-6 px-4 py-5 sm:px-6 lg:grid-cols-12">
      {/* Left/Main Conversational Voice Agent Column */}
      <div className="flex min-w-0 flex-col gap-4 lg:col-span-7">
        <div className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-sm">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h1 className="font-editorial text-2xl font-bold">{t('agentTitle')}</h1>
              <p className="mt-1 text-xs text-[var(--text-secondary)]">{t('agentSubtitle')}</p>
            </div>
            <div
              data-testid="agent-status-badge"
              className={`inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-semibold ${
                speechStatus === 'listening' || wakeState === 'standby'
                  ? 'bg-emerald-500/20 text-emerald-500 dark:text-emerald-400'
                  : speechStatus === 'speaking'
                    ? 'bg-[var(--accent-soft)] text-[var(--accent)]'
                    : speechStatus === 'paused'
                      ? 'bg-amber-500/20 text-amber-500 dark:text-amber-300'
                      : 'bg-[var(--bg-elevated)] text-[var(--text-secondary)]'
              }`}
            >
              <span className="h-2 w-2 rounded-full bg-current" />
              <span>{statusLabel}</span>
            </div>
          </div>

          {/* Animated Waveform + Mic + Background Wake-Word Toggle */}
          <div className="my-5 flex flex-col items-center justify-center rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-5">
            <div className="mb-4 flex h-12 items-center gap-1.5" aria-hidden="true">
              {[0.4, 0.8, 1, 0.65, 0.95, 0.5, 0.85, 0.6, 0.9, 0.45].map((h, i) => {
                const active =
                  speechStatus === 'listening' ||
                  speechStatus === 'speaking' ||
                  isThinking ||
                  wakeState === 'standby';
                return (
                  <motion.span
                    key={i}
                    animate={active ? { scaleY: [0.35, h, 0.35] } : { scaleY: 0.25 }}
                    transition={{
                      repeat: active ? Infinity : 0,
                      duration: wakeState === 'standby' && speechStatus === 'idle' ? 1.5 : 0.85,
                      delay: i * 0.06,
                    }}
                    className="h-10 w-1.5 origin-center rounded-full bg-gradient-to-t from-[var(--accent)] to-[var(--accent-violet)]"
                  />
                );
              })}
            </div>

            <div className="flex flex-wrap items-center justify-center gap-2.5">
              <button
                type="button"
                data-testid="mic-toggle-btn"
                onClick={() => void toggleMicCapture()}
                className={`inline-flex items-center gap-2 rounded-2xl px-5 py-2.5 text-sm font-semibold text-white shadow transition ${
                  speechStatus === 'listening' ? 'bg-red-500' : 'bg-[var(--accent)] hover:opacity-95'
                }`}
              >
                {speechStatus === 'listening' ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
                <span>{conversationOpen ? (languageState.interfaceLanguage === 'hi' ? 'बातचीत बंद करें' : 'End conversation') : t('agentMicStart')}</span>
              </button>

              {conversationOpen && speechStatus === 'speaking' && !isThinking && (
                <button type="button" onClick={askFollowup}
                  className="rounded-xl border border-[var(--border-subtle)] px-3 py-2 text-xs font-semibold">
                  {languageState.interfaceLanguage === 'hi' ? 'बीच में सवाल पूछें' : 'Ask a follow-up'}
                </button>
              )}

              <button
                type="button"
                data-testid="agent-wispr-btn"
                disabled={wisprState === 'transcribing'}
                onClick={() => void toggleWisprCapture(transcriptInputRef.current)}
                className={`inline-flex items-center gap-2 rounded-2xl border px-4 py-2.5 text-xs font-semibold transition ${
                  wisprState === 'recording'
                    ? 'border-red-500 bg-red-500 text-white'
                    : wisprState === 'dictate_ready'
                      ? 'border-violet-500 bg-violet-600 text-white'
                      : 'border-violet-500/40 bg-violet-500/10 text-violet-600 hover:bg-violet-500/20 dark:text-violet-300'
                }`}
              >
                <Sparkles className="h-4 w-4" />
                <span>
                  {wisprApiConfigured
                    ? wisprState === 'recording'
                      ? 'Stop Wispr'
                      : wisprState === 'transcribing'
                        ? 'Wispr Transcribing...'
                        : 'Wispr Flow Mic'
                    : wisprState === 'dictate_ready'
                      ? 'Wispr Dictate Ready'
                      : 'Dictate (Wispr Flow)'}
                </span>
              </button>

              <button
                type="button"
                data-testid="agent-wake-toggle"
                onClick={() => void toggleWakeStandby()}
                aria-pressed={wakeStandbyEnabled}
                className={`inline-flex items-center gap-2 rounded-2xl border px-4 py-2.5 text-xs font-semibold transition ${
                  wakeStandbyEnabled
                    ? 'border-emerald-500 bg-emerald-500 text-white'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)]'
                }`}
              >
                <Radio className="h-4 w-4" />
                <span>{wakeStandbyEnabled ? 'Standby ON ("Hey Flash")' : 'Enable Wake Word ("Hey Flash")'}</span>
              </button>

              {/Mac/i.test(navigator.platform) && ['localhost', '127.0.0.1'].includes(location.hostname) && (
                <a href={`flashai-voice://listen${languageState.conversationLanguage === 'hi' ? '?language=hi-IN' : languageState.conversationLanguage === 'en' ? '?language=en-IN' : ''}`} onClick={() => { if (wakeStandbyEnabled) void toggleWakeStandby(); }}
                  className="rounded-xl border border-[var(--border-subtle)] px-3 py-2 text-xs font-semibold">
                  {languageState.interfaceLanguage === 'hi' ? 'Mac सहायक खोलें' : 'Open Mac assistant'}
                </a>
              )}

              {speechStatus === 'speaking' && (
                <button
                  type="button"
                  onClick={pauseSpeech}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-xs font-semibold"
                >
                  <Pause className="h-3.5 w-3.5" />
                  <span>{t('agentPauseSpeech')}</span>
                </button>
              )}

              {speechStatus === 'paused' && (
                <button
                  type="button"
                  onClick={resumeSpeech}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-xs font-semibold"
                >
                  <Play className="h-3.5 w-3.5" />
                  <span>{t('agentResumeSpeech')}</span>
                </button>
              )}

              {(speechStatus === 'speaking' || speechStatus === 'paused') && (
                <button
                  type="button"
                  onClick={stopSpeech}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-xs font-semibold text-red-500"
                >
                  <Square className="h-3.5 w-3.5" />
                  <span>{t('agentStopSpeech')}</span>
                </button>
              )}
            </div>

            <p className="mt-2.5 text-center text-[11px] text-[var(--text-muted)]">
              {languageState.interfaceLanguage === 'hi'
                ? 'ब्राउज़र में सुनने के लिए यह टैब खुला रखें और माइक्रोफ़ोन की अनुमति दें।'
                : 'To listen in the browser, keep this tab open and allow microphone access.'}
            </p>

            <details className="mt-3 w-full max-w-lg rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3 text-xs text-[var(--text-secondary)]">
              <summary className="cursor-pointer font-semibold text-[var(--text-primary)]">
                {languageState.interfaceLanguage === 'hi' ? 'Mac मेनू बार में FlashAI कैसे इस्तेमाल करें' : 'Use FlashAI in the Mac menu bar'}
              </summary>
              <p className="mt-2">
                {languageState.interfaceLanguage === 'hi'
                  ? 'मेनू बार में बैकग्राउंड सहायक के लिए अलग Mac ऐप चाहिए। वेबसाइट अपने आप ऐप इंस्टॉल नहीं कर सकती या माइक्रोफ़ोन चालू नहीं कर सकती।'
                  : 'The menu-bar assistant requires a separate Mac app. A website cannot install it or turn on your microphone automatically.'}
              </p>
              <p className="mt-2">
                {languageState.interfaceLanguage === 'hi'
                  ? 'अभी यह ऐप केवल स्थानीय डेवलपमेंट के लिए उपलब्ध है; वेबसाइट पर आने वाले लोगों के लिए इंस्टॉलर अभी उपलब्ध नहीं है।'
                  : 'The app currently requires a local development setup; an installer for website visitors is not available yet.'}
              </p>
            </details>

            {/Mac/i.test(navigator.platform) && ['localhost', '127.0.0.1'].includes(location.hostname) && (
              <p className="mt-2 text-center text-[11px] text-[var(--text-muted)]">
                First run <code>npm run mac:voice:build</code> in the project, then open <code>mac/FlashAIVoice/build/FlashAI Voice.app</code>. Start listening from its menu bar icon and allow microphone and speech recognition access. Keep the FlashAI server running.
              </p>
            )}

            {wisprState === 'dictate_ready' && (
              <div
                data-testid="agent-wispr-banner"
                className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-violet-500/40 bg-violet-500/10 px-3 py-2 text-xs text-violet-700 dark:text-violet-200"
              >
                <span>
                  <strong>Wispr Flow Ready:</strong> Hold your Wispr Flow hotkey &amp; speak (Hindi/Hinglish/English) into the transcript box below.
                </span>
                <label className="inline-flex cursor-pointer items-center gap-1.5 font-semibold">
                  <input
                    type="checkbox"
                    checked={wisprAutoSend}
                    onChange={(e) => setWisprAutoSend(e.target.checked)}
                    className="rounded accent-violet-600"
                  />
                  <span>Auto-send &amp; speak</span>
                </label>
                <button
                  type="button"
                  onClick={() => setWisprState('idle')}
                  className="rounded-lg px-1.5 py-0.5 text-[11px] hover:bg-violet-500/20"
                >
                  Done
                </button>
              </div>
            )}

            {micBlockedReason && (
              <div
                role="status"
                data-testid="mic-unavailable-banner"
                className="mt-3 flex items-center gap-2 rounded-xl border border-amber-500/40 bg-amber-500/10 px-3 py-2 text-xs text-amber-600 dark:text-amber-300"
              >
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{micBlockedReason}</span>
              </div>
            )}

            {subtitleText && (
              <div
                data-testid="agent-live-subtitles"
                className="mt-3 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 py-2 text-center text-xs font-medium text-[var(--text-primary)]"
              >
                <span className="me-1.5 text-[10px] uppercase tracking-wider text-[var(--accent)]">
                  {t('agentSubtitlesLabel')}:
                </span>
                {subtitleText}
              </div>
            )}
          </div>

          {/* Voice, Speed, Conversation Language */}
          <div className="mb-4 grid gap-2.5 sm:grid-cols-3">
            <label className="flex min-w-0 flex-col gap-1 text-[11px] text-[var(--text-secondary)]">
              <span>{t('langStateConversation')}</span>
              <select
                value={languageState.conversationLanguage}
                onChange={(e) => setConversationLanguage(e.target.value as LocaleCode)}
                className="w-full min-w-0 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2.5 py-1.5 text-xs font-medium text-[var(--text-primary)]"
              >
                {allLocales.map((l) => (
                  <option key={l.code} value={l.code} className="bg-[var(--bg-surface)]">
                    {l.nativeName} ({l.name})
                  </option>
                ))}
              </select>
            </label>

            <label className="flex min-w-0 flex-col gap-1 text-[11px] text-[var(--text-secondary)]">
              <span>{t('agentVoiceLabel')} ({convDef.speech.ttsSupported})</span>
              <select
                value={voiceURI}
                onChange={(e) => setVoiceURI(e.target.value)}
                className="w-full min-w-0 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2.5 py-1.5 text-xs font-medium text-[var(--text-primary)]"
              >
                <option value="">Auto ({convDef.bcp47})</option>
                {voices.map((v) => (
                  <option key={v.voiceURI} value={v.voiceURI} className="bg-[var(--bg-surface)]">
                    {v.name} ({v.lang})
                  </option>
                ))}
              </select>
            </label>

            <label className="flex min-w-0 flex-col gap-1 text-[11px] text-[var(--text-secondary)]">
              <span>{t('agentSpeedLabel')}</span>
              <select
                value={rate}
                onChange={(e) => setRate(Number(e.target.value))}
                className="w-full min-w-0 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2.5 py-1.5 text-xs font-medium text-[var(--text-primary)]"
              >
                {[0.8, 1, 1.15, 1.25, 1.5].map((r) => (
                  <option key={r} value={r} className="bg-[var(--bg-surface)]">
                    {r}x
                  </option>
                ))}
              </select>
            </label>
          </div>

          {playbackError && (
            <p role="alert" className="mb-4 rounded-xl bg-amber-500/10 p-3 text-sm">
              {languageState.interfaceLanguage === 'hi'
                ? 'आवाज़ शुरू नहीं हुई। जवाब के पास स्पीकर दबाकर दोबारा सुनें।'
                : 'Audio could not start. Press the speaker beside the reply to try again.'}
            </p>
          )}

          <div
            data-testid="agent-focused-story"
            className="mb-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2 text-xs"
          >
            <div className="flex min-w-0 flex-1 items-center gap-2">
              <span className="shrink-0 font-semibold text-[var(--accent)]">{t('agentActiveStoryLabel')}:</span>
              <select
                aria-label={t('agentActiveStoryLabel')}
                value={selectedStory?.id || ''}
                onChange={(e) => {
                  const found = stories.find((s) => s.id === e.target.value) || null;
                  void selectStoryAndSpeak(found);
                }}
                className="w-full min-w-0 flex-1 truncate rounded-lg bg-transparent font-medium text-[var(--text-primary)] focus:outline-none"
              >
                <option value="" className="bg-[var(--bg-surface)]">
                  — {t('feedAllCategories')} —
                </option>
                {stories.map((st) => (
                  <option key={st.id} value={st.id} className="bg-[var(--bg-surface)]">
                    [{st.category}] {st.headline}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex shrink-0 items-center gap-1.5">
              {selectedStory && (
                <button
                  type="button"
                  data-testid="agent-speak-selected-btn"
                  disabled={isThinking}
                  onClick={() => void selectStoryAndSpeak(selectedStory)}
                  className="inline-flex items-center gap-1 rounded-lg bg-[var(--accent)] px-2.5 py-1 text-[11px] font-semibold text-white transition hover:opacity-95 disabled:opacity-50"
                >
                  <Volume2 className="h-3 w-3" />
                  <span>{t('actionListen')}</span>
                </button>
              )}
              <button
                type="button"
                onClick={clearTurns}
                title={t('agentClearContext')}
                className="shrink-0 rounded-lg p-1 text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              >
                <RotateCcw className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          <div className="mb-4">
            <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
              {t('agentSamplePromptsLabel')}
            </p>
            <div className="flex flex-wrap gap-1.5">
              {[
                'AI regulation wali story simple Hindi mein samjhao.',
                'What is still uncertain?',
                'Mujhe technology aur India ki important news Hinglish mein do minute mein batao.',
                'Open Explore',
              ].map((sample) => (
                <button
                  key={sample}
                  type="button"
                  onClick={() => void sendMessage(sample)}
                  className="rounded-full border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-1 text-left text-xs text-[var(--text-secondary)] hover:border-[var(--accent)] hover:text-[var(--text-primary)]"
                >
                  {sample}
                </button>
              ))}
            </div>
          </div>

          {pendingConfirm && (
            <div
              data-testid="agent-confirmation-card"
              className="mb-4 rounded-2xl border border-amber-500/40 bg-amber-500/10 p-3.5 text-xs"
            >
              <p className="font-bold text-amber-600 dark:text-amber-300">{t('agentConfirmationTitle')}</p>
              <p className="mt-1 text-[var(--text-primary)]">{pendingConfirm.prompt}</p>
              <div className="mt-3 flex gap-2">
                <button
                  type="button"
                  onClick={() => void confirmPendingAction()}
                  className="inline-flex items-center gap-1 rounded-xl bg-[var(--accent)] px-3 py-1.5 font-semibold text-white"
                >
                  <Check className="h-3.5 w-3.5" />
                  <span>{t('actionConfirm')}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setPendingConfirm(null)}
                  className="inline-flex items-center gap-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1.5 font-semibold text-[var(--text-secondary)]"
                >
                  <X className="h-3.5 w-3.5" />
                  <span>{t('actionCancel')}</span>
                </button>
              </div>
            </div>
          )}

          <div className="mb-4 max-h-80 space-y-3 overflow-y-auto pe-1" data-testid="agent-conversation-list">
            {turns.map((turn) => (
              <div
                key={turn.id}
                data-testid={`agent-turn-${turn.role}`}
                className={`rounded-2xl p-3.5 text-sm leading-relaxed ${
                  turn.role === 'user'
                    ? 'ms-8 bg-[var(--accent-soft)] text-[var(--text-primary)]'
                    : 'me-4 border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-primary)]'
                }`}
              >
                <div className="mb-1 flex items-center justify-between text-[11px] text-[var(--text-muted)]">
                  <span>
                    {turn.role === 'user' ? 'You' : 'FlashAI'} • {getLocaleDefinition(turn.language).nativeName}
                  </span>
                  {turn.role === 'assistant' && (
                    <button
                      type="button"
                      onClick={() => speakText(turn.text, turn.language, 'agent')}
                      aria-label={t('actionListen')}
                      className="rounded-lg p-1 hover:text-[var(--accent)]"
                    >
                      <Volume2 className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
                <div className="whitespace-pre-line">{turn.text}</div>

                {turn.searchUrl && (
                  <a href={turn.searchUrl} target="_blank" rel="noopener noreferrer" className="mt-2 inline-block underline">
                    {turn.language.startsWith('hi') ? 'वेब पर नतीजे देखें' : 'View web results'}
                  </a>
                )}
                {turn.citations && turn.citations.length > 0 && (
                  <div className="mt-2.5 border-t border-[var(--border-subtle)] pt-2">
                    <div className="mb-1 text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                      {t('agentSourcesLabel')}
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {turn.citations.map((c, i) => (
                        <a
                          key={`${turn.id}-${c.url}-${c.publisher}`}
                          href={c.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          data-testid="agent-citation-link"
                          className="inline-flex items-center gap-1 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-0.5 text-[11px] font-medium text-[var(--accent)] hover:underline"
                        >
                          <span>{turn.searchTopic && `[${i + 1}] `}{c.publisher} · {c.headline}</span>
                          <ExternalLink className="h-2.5 w-2.5" />
                        </a>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              void sendMessage();
            }}
            className="space-y-2"
          >
            <label htmlFor="agent-transcript-input" className="block text-[11px] font-semibold text-[var(--text-secondary)]">
              {t('agentTranscriptLabel')}
            </label>
            <div className="flex gap-2">
              <textarea
                ref={transcriptInputRef}
                id="agent-transcript-input"
                data-testid="agent-text-input"
                rows={2}
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                onCompositionStart={() => {
                  isComposingRef.current = true;
                }}
                onCompositionEnd={() => {
                  isComposingRef.current = false;
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
                    e.preventDefault();
                    void sendMessage();
                  }
                }}
                placeholder={t('agentInputPlaceholder')}
                className="min-h-[52px] min-w-0 flex-1 resize-y rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3.5 py-2.5 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent)] focus:outline-none"
              />
              <button
                type="submit"
                data-testid="agent-send-btn"
                disabled={isThinking || !inputText.trim()}
                className="inline-flex shrink-0 items-center justify-center gap-1.5 self-end rounded-2xl bg-[var(--accent)] px-4 py-3 text-sm font-semibold text-white transition hover:opacity-95 disabled:opacity-50"
              >
                <Send className="h-4 w-4" />
                <span>{t('agentSendButton')}</span>
              </button>
            </div>
          </form>
        </div>
      </div>

      {/* Right Column: Personalized Audio Briefing Builder & Synced Player */}
      <div className="flex min-w-0 flex-col gap-4 lg:col-span-5">
        <div className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-sm">
          <div className="mb-3 flex items-center gap-2">
            <Headphones className="h-5 w-5 text-[var(--accent)]" />
            <h2 className="font-editorial text-xl font-bold">{t('briefingTitle')}</h2>
          </div>

          <div className="mb-3 flex flex-wrap gap-1.5">
            {NEWS_CATEGORIES.slice(0, 6).map((cat) => {
              const active = briefingTopics.includes(cat);
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() =>
                    setBriefingTopics((prev) =>
                      prev.includes(cat) ? (prev.length > 1 ? prev.filter((c) => c !== cat) : prev) : [...prev, cat]
                    )
                  }
                  className={`rounded-full border px-2.5 py-1 text-xs font-medium ${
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

          <div className="mb-3 grid grid-cols-3 gap-2 text-xs">
            <div className="flex rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-1">
              {(['morning', 'evening'] as const).map((fmt) => (
                <button
                  key={fmt}
                  type="button"
                  onClick={() => setBriefingFormat(fmt)}
                  className={`flex-1 rounded-lg py-1.5 text-[11px] font-semibold ${
                    briefingFormat === fmt ? 'bg-[var(--accent)] text-white' : 'text-[var(--text-secondary)]'
                  }`}
                >
                  {fmt === 'morning' ? t('briefingFormatMorning') : t('briefingFormatEvening')}
                </button>
              ))}
            </div>

            <div className="flex rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-1">
              {[1, 3, 5].map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setBriefingMinutes(m)}
                  className={`flex-1 rounded-lg py-1.5 text-[11px] font-semibold ${
                    briefingMinutes === m ? 'bg-[var(--accent)] text-white' : 'text-[var(--text-secondary)]'
                  }`}
                >
                  {m}m
                </button>
              ))}
            </div>

            <select
              aria-label="Briefing language"
              value={briefingLang}
              onChange={(e) => setBriefingLang(e.target.value as LocaleCode)}
              className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2 text-xs font-medium"
            >
              {allLocales.map((l) => (
                <option key={l.code} value={l.code} className="bg-[var(--bg-surface)]">
                  {l.nativeName}
                </option>
              ))}
            </select>
          </div>

          <button
            type="button"
            data-testid="generate-briefing-btn"
            disabled={generatingBriefing}
            onClick={() =>
              void buildBriefing({
                topics: briefingTopics,
                format: briefingFormat,
                language: briefingLang,
                durationMinutes: briefingMinutes,
              })
            }
            className="w-full rounded-2xl bg-[var(--accent)] py-2.5 text-xs font-semibold text-white transition hover:opacity-95 disabled:opacity-60"
          >
            {t('briefingGenerate')}
          </button>

          {activeBriefing && (
            <div className="mt-4 space-y-3" data-testid="active-briefing-player">
              <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-3.5">
                <div className="flex items-center justify-between gap-2">
                  <div className="text-xs font-bold text-[var(--text-primary)]">{activeBriefing.title}</div>
                  <span className="rounded-full bg-[var(--accent-soft)] px-2 py-0.5 text-[10px] font-bold text-[var(--accent)]">
                    {activeBriefing.targetMinutes} {t('briefingDurationMin')}
                  </span>
                </div>

                <div className="mt-3 flex flex-wrap items-center gap-2">
                  {playbackMode === 'briefing' && speechStatus === 'speaking' ? (
                    <button
                      type="button"
                      data-testid="briefing-pause-btn"
                      onClick={pauseSpeech}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-amber-500 px-3.5 py-1.5 text-xs font-semibold text-slate-950"
                    >
                      <Pause className="h-3.5 w-3.5" />
                      <span>{t('briefingPause')}</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      data-testid="briefing-play-btn"
                      onClick={playActiveBriefing}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--accent)] px-3.5 py-1.5 text-xs font-semibold text-white"
                    >
                      <Play className="h-3.5 w-3.5" />
                      <span>
                        {playbackMode === 'briefing' && speechStatus === 'paused'
                          ? t('briefingResume')
                          : t('briefingPlay')}
                      </span>
                    </button>
                  )}

                  {playbackMode === 'briefing' && (speechStatus === 'speaking' || speechStatus === 'paused') && (
                    <>
                      <button
                        type="button"
                        onClick={stopSpeech}
                        className="inline-flex items-center gap-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1.5 text-xs font-semibold"
                      >
                        <Square className="h-3 w-3" />
                        <span>{t('briefingStop')}</span>
                      </button>

                      <button
                        type="button"
                        onClick={interruptBriefingToAsk}
                        className="inline-flex items-center gap-1 rounded-xl bg-[var(--accent-soft)] px-3 py-1.5 text-xs font-semibold text-[var(--accent)]"
                      >
                        <MessageSquarePlus className="h-3.5 w-3.5" />
                        <span>{t('briefingInterruptAsk')}</span>
                      </button>
                    </>
                  )}
                </div>
              </div>

              <div>
                <div className="mb-2 text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                  {t('briefingTranscriptTitle')}
                </div>
                <div className="max-h-72 space-y-2 overflow-y-auto pe-1" data-testid="briefing-transcript">
                  {activeBriefing.segments.map((seg, idx) => {
                    const isCurrent = playbackMode === 'briefing' && activeSegmentIndex === idx;
                    return (
                      <div
                        key={seg.id}
                        ref={(el) => {
                          segmentRefs.current[idx] = el;
                        }}
                        data-testid={`briefing-segment-${idx}`}
                        data-active={isCurrent ? 'true' : 'false'}
                        className={`rounded-2xl border p-3 text-xs leading-relaxed transition ${
                          isCurrent
                            ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--text-primary)] shadow-sm'
                            : 'border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-secondary)]'
                        }`}
                      >
                        <div className="mb-1 flex items-center justify-between gap-2 text-[10px] font-bold">
                          <span className="text-[var(--accent)]">{seg.publisher}</span>
                          {isCurrent && <span className="text-[var(--accent)]">● Playing</span>}
                        </div>
                        <p>{seg.speakerText}</p>
                        <a
                          href={seg.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="mt-1.5 inline-flex items-center gap-1 text-[10px] font-semibold text-[var(--accent)] hover:underline"
                        >
                          <span>{seg.storyHeadline}</span>
                          <ExternalLink className="h-2.5 w-2.5" />
                        </a>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
