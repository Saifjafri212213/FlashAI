import React from 'react';
import { Bookmark, ExternalLink, Mic, Trash2 } from 'lucide-react';
import type { NewsStory } from '@shared/types';
import { useI18n } from '../../i18n/I18nProvider';

interface SavedViewProps {
  bookmarks: Array<{ storyId: string; storySnapshot: NewsStory; savedAt: string }>;
  history: Array<{ id: string; kind: string; title: string; createdAt: string }>;
  onOpenStory: (story: NewsStory) => void;
  onRemoveBookmark: (story: NewsStory) => void;
  onAskAI: (story: NewsStory) => void;
  onClearMemory: () => void;
}

export const SavedView: React.FC<SavedViewProps> = ({
  bookmarks,
  history,
  onOpenStory,
  onRemoveBookmark,
  onAskAI,
  onClearMemory,
}) => {
  const { t, formatDate } = useI18n();

  return (
    <section className="mx-auto w-full max-w-6xl space-y-6 px-4 py-5 sm:px-6" data-testid="saved-view">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-editorial text-2xl font-bold">{t('savedTitle')}</h1>
        {(bookmarks.length > 0 || history.length > 0) && (
          <button
            type="button"
            onClick={onClearMemory}
            className="inline-flex items-center gap-1.5 rounded-xl border border-red-500/30 bg-red-500/10 px-3 py-1.5 text-xs font-semibold text-red-400"
          >
            <Trash2 className="h-3.5 w-3.5" />
            <span>{t('profileResetHistory')}</span>
          </button>
        )}
      </div>

      {bookmarks.length === 0 ? (
        <div className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-8 text-center text-sm text-[var(--text-secondary)]">
          <Bookmark className="mx-auto mb-2 h-8 w-8 opacity-40" />
          <p>{t('savedEmpty')}</p>
        </div>
      ) : (
        <div className="space-y-4">
          {bookmarks.map((item) => {
            const st = item.storySnapshot;
            return (
              <div
                key={item.storyId}
                data-testid={`saved-card-${item.storyId}`}
                className="flex flex-col gap-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 shadow-[0_2px_10px_rgba(15,23,42,0.06)] sm:flex-row"
              >
                <img
                  src={st.imageUrl}
                  alt={st.headline}
                  className="h-44 w-full shrink-0 rounded-lg object-cover sm:h-40 sm:w-56"
                />
                <div className="flex min-w-0 flex-1 flex-col">
                  <div className="mb-1.5 flex items-center justify-between text-xs text-[var(--text-secondary)]">
                    <span className="font-semibold text-[var(--accent)]">{st.category}</span>
                    <span>{formatDate(item.savedAt)}</span>
                  </div>
                  <h2
                    onClick={() => onOpenStory(st)}
                    className="font-editorial cursor-pointer text-lg font-bold hover:text-[var(--accent)]"
                  >
                    {st.headline}
                  </h2>
                  <p className="mt-2 flex-1 text-xs leading-relaxed text-[var(--text-secondary)]">{st.summary}</p>
                  <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-[var(--border-subtle)] pt-3">
                    <button
                      type="button"
                      onClick={() => onOpenStory(st)}
                      className="rounded-lg bg-[var(--bg-elevated)] px-3 py-1.5 text-xs font-semibold"
                    >
                      {t('actionReadMore')}
                    </button>
                    <button
                      type="button"
                      onClick={() => onAskAI(st)}
                      className="inline-flex items-center gap-1 rounded-lg bg-[var(--accent-soft)] px-3 py-1.5 text-xs font-semibold text-[var(--accent)]"
                    >
                      <Mic className="h-3.5 w-3.5" />
                      <span>{t('actionAskAI')}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onRemoveBookmark(st)}
                      className="ms-auto rounded-lg px-2.5 py-1.5 text-xs font-semibold text-red-400 hover:bg-red-500/10"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                    <a
                      href={st.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-xs text-[var(--accent)] hover:underline"
                    >
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {history.length > 0 && (
        <div className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
          <h2 className="mb-3 text-sm font-bold uppercase tracking-wider text-[var(--text-secondary)]">
            {t('agentHistoryLabel')}
          </h2>
          <div className="space-y-2">
            {history.slice(0, 8).map((h) => (
              <div
                key={h.id}
                className="flex items-center justify-between rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3.5 py-2 text-xs"
              >
                <span className="truncate font-medium text-[var(--text-primary)]">
                  <span className="me-2 rounded bg-[var(--accent-soft)] px-1.5 py-0.5 text-[10px] font-bold uppercase text-[var(--accent)]">
                    {h.kind}
                  </span>
                  {h.title}
                </span>
                <span className="shrink-0 text-[var(--text-muted)]">{formatDate(h.createdAt)}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
};
