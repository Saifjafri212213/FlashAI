import React, { useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  AlertCircle,
  ExternalLink,
  Maximize2,
  Mic,
  MicOff,
  Pause,
  Play,
  Radio,
  Send,
  Sparkles,
  Square,
  Volume2,
  X,
} from 'lucide-react';
import { getLocaleDefinition } from '@shared/locales';
import { useI18n } from '../../i18n/I18nProvider';
import { useVoice } from './VoiceContext';

export const BackgroundVoiceHud: React.FC<{ onExpandFullAgent: () => void }> = ({
  onExpandFullAgent,
}) => {
  const { t } = useI18n();
  const {
    speechStatus,
    wakeStandbyEnabled,
    wakeState,
    wisprApiConfigured,
    wisprState,
    wisprAutoSend,
    hudOpen,
    setHudOpen,
    isThinking,
    inputText,
    setInputText,
    micBlockedReason,
    subtitleText,
    turns,
    selectedStory,
    selectStoryAndSpeak,
    toggleWakeStandby,
    toggleMicCapture,
    toggleWisprCapture,
    sendMessage,
    pauseSpeech,
    resumeSpeech,
    stopSpeech,
  } = useVoice();

  const hudInputRef = useRef<HTMLInputElement | null>(null);
  const hudComposingRef = useRef(false);

  useEffect(() => {
    if (!hudOpen || wisprState !== 'dictate_ready' || !wisprAutoSend || hudComposingRef.current || isThinking) {
      return;
    }
    const trimmed = inputText.trim();
    if (trimmed.length < 3) return;
    const timer = window.setTimeout(() => {
      if (!hudComposingRef.current && inputText.trim() === trimmed) {
        void sendMessage(trimmed, { conciseMode: true, openHud: true });
      }
    }, 1150);
    return () => window.clearTimeout(timer);
  }, [hudOpen, wisprState, wisprAutoSend, inputText, isThinking, sendMessage]);

  const latestTurns = turns.slice(-2);

  const pillLabel =
    speechStatus === 'listening'
      ? t('agentStateListening')
      : speechStatus === 'speaking'
        ? t('agentStateSpeaking')
        : isThinking
          ? t('agentStateProcessing')
          : wakeState === 'standby'
            ? 'Standby: Say "Hey Flash"'
            : wakeState === 'mic_blocked'
              ? 'Wake Mic unavailable'
              : wakeState === 'woken' ? 'Heard you' : 'FlashAI Voice (Cmd+K)';

  return (
    <div className="fixed bottom-20 end-4 z-40 flex flex-col items-end gap-2.5 lg:bottom-6">
      <AnimatePresence>
        {hudOpen && (
          <motion.div
            initial={{ opacity: 0, y: 14, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.96 }}
            data-testid="background-voice-hud"
            role="region"
            aria-label="FlashAI Background Voice Assistant"
            className="w-[340px] max-w-[calc(100vw-2rem)] rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-surface)] p-4 shadow-2xl sm:w-[390px]"
          >
            <div className="mb-2.5 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span
                  className={`h-2.5 w-2.5 rounded-full ${
                    wakeState === 'standby' || speechStatus === 'listening'
                      ? 'animate-pulse bg-emerald-500'
                      : speechStatus === 'speaking'
                        ? 'bg-[var(--accent)]'
                        : 'bg-[var(--text-muted)]'
                  }`}
                />
                <span className="text-xs font-bold text-[var(--text-primary)]">
                  FlashAI In-Short Voice HUD
                </span>
              </div>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => {
                    setHudOpen(false);
                    onExpandFullAgent();
                  }}
                  title="Open Full AI Agent"
                  className="rounded-lg p-1 text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)]"
                >
                  <Maximize2 className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  data-testid="hud-close-btn"
                  onClick={() => setHudOpen(false)}
                  aria-label={t('actionClose')}
                  className="rounded-lg p-1 text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Opt-in Wake Word Toggle + Browser Capability Note */}
            <div className="mb-2.5 flex items-center justify-between gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2 text-[11px]">
              <div className="min-w-0">
                <div className="font-semibold text-[var(--text-primary)]">
                  Hands-Free Wake Word ("Hey Flash")
                </div>
                <div className="text-[10px] text-[var(--text-muted)]">
                  Works while this tab is open; mobile browsers pause mic if locked.
                </div>
              </div>
              <button
                type="button"
                data-testid="hud-wake-toggle"
                onClick={() => void toggleWakeStandby()}
                aria-pressed={wakeStandbyEnabled}
                className={`shrink-0 rounded-lg px-2.5 py-1 text-[11px] font-bold transition ${
                  wakeStandbyEnabled
                    ? 'bg-emerald-500 text-white'
                    : 'bg-[var(--bg-surface)] text-[var(--text-secondary)]'
                }`}
              >
                {wakeStandbyEnabled ? 'ON' : 'OFF'}
              </button>
            </div>

            {micBlockedReason && (
              <div
                role="status"
                data-testid="hud-mic-blocked"
                className="mb-2.5 flex items-start gap-2 rounded-xl border border-amber-500/40 bg-amber-500/10 px-2.5 py-2 text-[11px] text-amber-600 dark:text-amber-300"
              >
                <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                <span>{micBlockedReason}</span>
              </div>
            )}

            {selectedStory && (
              <div className="mb-2.5 flex items-center justify-between gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2.5 py-1.5 text-[11px]">
                <span className="min-w-0 truncate text-[var(--text-secondary)]">
                  <strong className="text-[var(--accent)]">{selectedStory.category}:</strong>{' '}
                  {selectedStory.headline}
                </span>
                <button
                  type="button"
                  data-testid="hud-speak-selected-btn"
                  disabled={isThinking}
                  onClick={() => void selectStoryAndSpeak(selectedStory, { conciseMode: true, openHud: true })}
                  className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-[var(--accent)] px-2 py-1 text-[10px] font-semibold text-white disabled:opacity-50"
                >
                  <Volume2 className="h-3 w-3" />
                  <span>{t('actionListen')}</span>
                </button>
              </div>
            )}

            {/* Playback controls & subtitles */}
            {(speechStatus === 'speaking' || speechStatus === 'paused') && (
              <div className="mb-2.5 rounded-xl border border-[var(--accent)]/30 bg-[var(--accent-soft)] p-2.5 text-xs">
                {subtitleText && (
                  <p className="mb-2 text-[11px] font-medium text-[var(--text-primary)]">{subtitleText}</p>
                )}
                <div className="flex items-center gap-1.5">
                  {speechStatus === 'speaking' ? (
                    <button
                      type="button"
                      onClick={pauseSpeech}
                      className="inline-flex items-center gap-1 rounded-lg bg-[var(--bg-surface)] px-2.5 py-1 text-[11px] font-semibold"
                    >
                      <Pause className="h-3 w-3" />
                      <span>{t('agentPauseSpeech')}</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={resumeSpeech}
                      className="inline-flex items-center gap-1 rounded-lg bg-[var(--bg-surface)] px-2.5 py-1 text-[11px] font-semibold"
                    >
                      <Play className="h-3 w-3" />
                      <span>{t('agentResumeSpeech')}</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={stopSpeech}
                    className="inline-flex items-center gap-1 rounded-lg bg-[var(--bg-surface)] px-2.5 py-1 text-[11px] font-semibold text-red-500"
                  >
                    <Square className="h-3 w-3" />
                    <span>{t('agentStopSpeech')}</span>
                  </button>
                </div>
              </div>
            )}

            {/* Latest In-Short Response */}
            {latestTurns.length > 0 && (
              <div className="mb-2.5 max-h-44 space-y-2 overflow-y-auto pe-1" data-testid="hud-turns">
                {latestTurns.map((turn) => (
                  <div
                    key={turn.id}
                    className={`rounded-xl p-2.5 text-xs leading-relaxed ${
                      turn.role === 'user'
                        ? 'bg-[var(--accent-soft)] text-[var(--text-primary)]'
                        : 'border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-primary)]'
                    }`}
                  >
                    <div className="mb-0.5 text-[10px] font-semibold text-[var(--text-muted)]">
                      {turn.role === 'user' ? 'You' : 'FlashAI'} • {getLocaleDefinition(turn.language).nativeName}
                    </div>
                    <div>{turn.text}</div>
                    {turn.citations && turn.citations.length > 0 && (
                      <div className="mt-1.5 flex flex-wrap gap-1">
                        {turn.citations.slice(0, 2).map((c) => (
                          <a
                            key={`${turn.id}-${c.url}`}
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

            {/* Quick Voice & Wispr-Flow Text Form */}
            {wisprState === 'dictate_ready' && (
              <div className="mb-1.5 rounded-lg bg-violet-500/10 px-2.5 py-1 text-[10px] font-medium text-violet-600 dark:text-violet-300">
                Wispr Flow Ready — Hold your Mac Wispr hotkey &amp; speak below.
              </div>
            )}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                void sendMessage(undefined, { conciseMode: true, openHud: true });
              }}
              className="flex items-center gap-1.5"
            >
              <button
                type="button"
                data-testid="hud-mic-btn"
                onClick={() => void toggleMicCapture()}
                aria-label={t('agentMicStart')}
                className={`rounded-xl p-2 text-white transition ${
                  speechStatus === 'listening' ? 'bg-red-500' : 'bg-[var(--accent)]'
                }`}
              >
                {speechStatus === 'listening' ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
              </button>
              <button
                type="button"
                data-testid="hud-wispr-btn"
                disabled={wisprState === 'transcribing'}
                onClick={() =>
                  void toggleWisprCapture(hudInputRef.current, { conciseMode: true, openHud: true })
                }
                title={wisprApiConfigured ? 'Wispr Flow voice input' : 'Dictate with Wispr Flow Desktop'}
                aria-label="Wispr Flow"
                className={`rounded-xl p-2 transition ${
                  wisprState === 'recording'
                    ? 'bg-red-500 text-white'
                    : wisprState === 'dictate_ready'
                      ? 'bg-violet-600 text-white'
                      : 'border border-violet-500/40 bg-violet-500/10 text-violet-600 dark:text-violet-300'
                }`}
              >
                <Sparkles className="h-4 w-4" />
              </button>
              <input
                ref={hudInputRef}
                type="text"
                data-testid="hud-text-input"
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                onCompositionStart={() => {
                  hudComposingRef.current = true;
                }}
                onCompositionEnd={() => {
                  hudComposingRef.current = false;
                }}
                placeholder="Ask news in short or dictate (Wispr)..."
                className="min-w-0 flex-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent)] focus:outline-none"
              />
              <button
                type="submit"
                data-testid="hud-send-btn"
                disabled={isThinking || !inputText.trim()}
                aria-label={t('agentSendButton')}
                className="rounded-xl bg-[var(--accent)] p-2 text-white disabled:opacity-40"
              >
                <Send className="h-4 w-4" />
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Persistent Floating Standby / Quick Ask Pill */}
      <div className="flex items-center gap-1.5 rounded-full border border-[var(--border-strong)] bg-[var(--bg-surface)] p-1 shadow-xl">
        <button
          type="button"
          data-testid="floating-wake-toggle"
          onClick={() => void toggleWakeStandby()}
          title="Toggle Hands-Free Wake Word ('Hey Flash')"
          className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition ${
            wakeState === 'standby'
              ? 'bg-emerald-500 text-white'
              : wakeState === 'mic_blocked'
                ? 'bg-amber-500/20 text-amber-600 dark:text-amber-300'
                : 'bg-[var(--bg-elevated)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
          }`}
        >
          <Radio className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">{wakeStandbyEnabled ? 'Standby ON' : 'Wake Mic'}</span>
        </button>

        <button
          type="button"
          data-testid="floating-hud-open"
          onClick={() => setHudOpen(!hudOpen)}
          className="inline-flex items-center gap-1.5 rounded-full bg-[var(--accent)] px-3.5 py-1.5 text-xs font-semibold text-white transition hover:opacity-95"
        >
          <Mic className="h-3.5 w-3.5" />
          <span aria-live="polite">{pillLabel}</span>
        </button>
      </div>
    </div>
  );
};
