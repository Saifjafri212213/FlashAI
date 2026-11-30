import React from 'react';
import { Bookmark, Compass, Home, Mic, User } from 'lucide-react';
import type { NavDestination } from '@shared/types';
import { useI18n } from '../i18n/I18nProvider';

interface NavigationShellProps {
  active: NavDestination;
  onNavigate: (dest: NavDestination) => void;
  savedCount: number;
  children: React.ReactNode;
}

export const NavigationShell: React.FC<NavigationShellProps> = ({
  active,
  onNavigate,
  savedCount,
  children,
}) => {
  const { t, formatNumber } = useI18n();

  const navItems: Array<{
    id: NavDestination;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    badge?: number;
  }> = [
    { id: 'home', label: t('navHome'), icon: Home },
    { id: 'explore', label: t('navExplore'), icon: Compass },
    { id: 'agent', label: t('navAgent'), icon: Mic },
    { id: 'saved', label: t('navSaved'), icon: Bookmark, badge: savedCount },
    { id: 'profile', label: t('navProfile'), icon: User },
  ];

  return (
    <div className="flex min-h-screen w-full overflow-x-clip bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      {/* Desktop Sidebar */}
      <aside
        aria-label="Primary navigation"
        className="hidden w-64 shrink-0 flex-col border-e border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-6 lg:flex"
      >
        <div className="mb-8 px-2">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[var(--accent)] to-[var(--accent-violet)] text-white shadow">
              <Mic className="h-4 w-4" />
            </div>
            <div>
              <div className="font-editorial text-xl font-bold tracking-tight">{t('appName')}</div>
              <div className="text-[11px] text-[var(--text-secondary)]">{t('tagline')}</div>
            </div>
          </div>
        </div>

        <nav className="flex flex-1 flex-col gap-1.5">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = active === item.id;
            return (
              <button
                key={item.id}
                type="button"
                data-testid={`nav-desktop-${item.id}`}
                onClick={() => onNavigate(item.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`flex items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-medium transition ${
                  isActive
                    ? 'bg-[var(--accent-soft)] text-[var(--accent)]'
                    : 'text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)]'
                }`}
              >
                <span className="flex min-w-0 items-center gap-3">
                  <Icon className="h-4 w-4 shrink-0" />
                  <span className="truncate">{item.label}</span>
                </span>
                {typeof item.badge === 'number' && item.badge > 0 && (
                  <span className="rounded-full bg-[var(--bg-elevated)] px-2 py-0.5 text-xs font-semibold text-[var(--text-primary)]">
                    {formatNumber(item.badge)}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="mt-auto rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-3.5">
          <p className="text-xs font-semibold text-[var(--text-primary)]">{t('agentTitle')}</p>
          <p className="mt-1 text-[11px] leading-relaxed text-[var(--text-secondary)]">
            {t('agentSubtitle')}
          </p>
          <button
            type="button"
            onClick={() => onNavigate('agent')}
            className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl bg-[var(--accent)] px-3 py-2 text-xs font-semibold text-white transition hover:opacity-95"
          >
            <Mic className="h-3.5 w-3.5" />
            <span>{t('actionAskAI')}</span>
          </button>
        </div>
      </aside>

      {/* Main Content Column */}
      <div className="flex min-w-0 flex-1 flex-col pb-20 lg:pb-0">{children}</div>

      {/* Mobile Compact Bottom Navigation (5 Destinations) */}
      <nav
        aria-label="Mobile navigation"
        data-testid="mobile-bottom-nav"
        className="fixed inset-x-0 bottom-0 z-40 flex items-center justify-around border-t border-[var(--border-subtle)] bg-[var(--bg-surface)]/95 px-1 py-1.5 backdrop-blur-md lg:hidden"
      >
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = active === item.id;
          return (
            <button
              key={item.id}
              type="button"
              data-testid={`nav-mobile-${item.id}`}
              onClick={() => onNavigate(item.id)}
              aria-current={isActive ? 'page' : undefined}
              className={`relative flex min-w-0 flex-1 flex-col items-center justify-center gap-0.5 rounded-xl px-1 py-1.5 text-[11px] font-medium transition ${
                isActive ? 'text-[var(--accent)]' : 'text-[var(--text-secondary)]'
              }`}
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span className="max-w-full truncate px-0.5">{item.label}</span>
              {typeof item.badge === 'number' && item.badge > 0 && (
                <span className="absolute top-0.5 end-2.5 rounded-full bg-[var(--accent)] px-1.5 text-[9px] font-bold text-white">
                  {formatNumber(item.badge)}
                </span>
              )}
            </button>
          );
        })}
      </nav>
    </div>
  );
};
