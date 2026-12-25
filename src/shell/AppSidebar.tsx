import { useEffect, useState } from 'react';
import { ChevronDown, ChevronRight, LogOut, User, X } from 'lucide-react';
import type { TopView } from '../store/usePatternForgeStore';
import { PRIMARY_NAV_MANIFEST, prefetchMicroFrontend } from './microFrontends';

interface AppSidebarProps {
  activeView: TopView;
  isHubView: boolean;
  libraryHome: boolean;
  isPrimaryNavCollapsed: boolean;
  isMobileNavOpen: boolean;
  onSelectNav: (id: TopView) => void;
  onCloseMobileNav: () => void;
  onSignOut: () => void;
}

const CORE_GROUPS = new Set(['Core', 'DSA & Logic', 'Practice']);

/**
 * Collapsible desktop navigation rail + true fixed mobile slide-over drawer
 * with backdrop, Escape-key close, and DSA-first section grouping.
 */
export function AppSidebar({
  activeView,
  isHubView,
  libraryHome,
  isPrimaryNavCollapsed,
  isMobileNavOpen,
  onSelectNav,
  onCloseMobileNav,
  onSignOut,
}: AppSidebarProps) {
  const coreItems = PRIMARY_NAV_MANIFEST.filter((item) => CORE_GROUPS.has(item.group));
  const secondaryItems = PRIMARY_NAV_MANIFEST.filter((item) => !CORE_GROUPS.has(item.group));
  const activeInSecondary = secondaryItems.some((item) =>
    item.id === 'system-design' ? isHubView : activeView === item.id
  );
  const [showMoreTracks, setShowMoreTracks] = useState(activeInSecondary);

  useEffect(() => {
    if (activeInSecondary) setShowMoreTracks(true);
  }, [activeInSecondary]);

  useEffect(() => {
    if (!isMobileNavOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onCloseMobileNav();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isMobileNavOpen, onCloseMobileNav]);

  const renderItem = (item: (typeof PRIMARY_NAV_MANIFEST)[number]) => {
    const Icon = item.icon;
    const isActive =
      item.id === 'start'
        ? activeView === 'start' && !libraryHome
        : item.id === 'system-design'
          ? isHubView
          : activeView === item.id;
    return (
      <button
        key={item.id}
        type="button"
        onClick={() => onSelectNav(item.id)}
        onMouseEnter={() => prefetchMicroFrontend(item.id)}
        onFocus={() => prefetchMicroFrontend(item.id)}
        aria-current={isActive ? 'page' : undefined}
        title={isPrimaryNavCollapsed ? item.label : undefined}
        className={`flex w-full min-h-[40px] lg:min-h-0 items-center gap-3 rounded-lg px-3 py-2 text-left text-xs font-semibold transition-colors ${
          isPrimaryNavCollapsed ? 'lg:justify-center lg:px-0' : ''
        } ${
          isActive
            ? 'bg-sky-600 text-white shadow-sm dark:bg-sky-500 dark:text-slate-950'
            : 'text-slate-600 hover:bg-slate-100 hover:text-slate-950 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white'
        }`}
      >
        <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
        <span className={`truncate ${isPrimaryNavCollapsed ? 'lg:hidden' : ''}`}>{item.label}</span>
      </button>
    );
  };

  return (
    <>
      {isMobileNavOpen && (
        <div
          aria-hidden="true"
          onClick={onCloseMobileNav}
          className="fixed inset-0 z-40 bg-slate-950/50 backdrop-blur-[1px] lg:hidden"
        />
      )}
      <aside
        id="primary-sidebar-navigation"
        aria-label="Primary studios"
        className={`${
          isMobileNavOpen
            ? 'fixed inset-y-0 left-0 z-50 flex w-72 max-w-[85vw] flex-col rounded-r-2xl border-r shadow-2xl'
            : 'hidden'
        } min-w-0 self-start border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900 pt-safe pb-safe lg:sticky lg:top-20 lg:z-auto lg:flex lg:w-auto lg:max-w-none lg:flex-col lg:rounded-xl lg:shadow-sm lg:max-h-[calc(100vh-6rem)] lg:overflow-y-auto`}
      >
        <div className="flex items-center justify-between border-b border-slate-100 px-3.5 py-3 dark:border-slate-800 lg:hidden shrink-0">
          <div className="text-xs font-semibold text-slate-800 dark:text-slate-100">
            PatternForge Studios ({PRIMARY_NAV_MANIFEST.length})
          </div>
          <button
            type="button"
            onClick={onCloseMobileNav}
            aria-label="Close navigation menu"
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <nav aria-label="Primary navigation" className="flex-1 overflow-y-auto space-y-3 p-2.5">
          <div className="space-y-1">
            <div
              className={`px-2.5 pb-0.5 text-[10px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500 ${
                isPrimaryNavCollapsed ? 'lg:hidden' : ''
              }`}
            >
              DSA &amp; Practice
            </div>
            {coreItems.map(renderItem)}
          </div>

          <div className="space-y-1 border-t border-slate-100 pt-2.5 dark:border-slate-800">
            <button
              type="button"
              onClick={() => setShowMoreTracks((open) => !open)}
              aria-expanded={showMoreTracks}
              className={`flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-[10px] font-semibold uppercase tracking-wider text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800 ${
                isPrimaryNavCollapsed ? 'lg:hidden' : ''
              }`}
            >
              <span>Systems, Cloud &amp; Other ({secondaryItems.length})</span>
              {showMoreTracks ? (
                <ChevronDown className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              ) : (
                <ChevronRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              )}
            </button>
            {(showMoreTracks || isPrimaryNavCollapsed) && (
              <div className="space-y-1">{secondaryItems.map(renderItem)}</div>
            )}
          </div>

          <div className="space-y-1 border-t border-slate-100 pt-2.5 dark:border-slate-800">
            <button
              type="button"
              onClick={() => onSelectNav('profile')}
              onMouseEnter={() => prefetchMicroFrontend('profile')}
              onFocus={() => prefetchMicroFrontend('profile')}
              aria-current={activeView === 'profile' ? 'page' : undefined}
              title={isPrimaryNavCollapsed ? 'Profile & Stats' : undefined}
              className={`flex w-full min-h-[40px] lg:min-h-0 items-center gap-3 rounded-lg px-3 py-2 text-left text-xs font-semibold transition-colors ${
                isPrimaryNavCollapsed ? 'lg:justify-center lg:px-0' : ''
              } ${
                activeView === 'profile'
                  ? 'bg-sky-600 text-white dark:bg-sky-500 dark:text-slate-950'
                  : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
              }`}
            >
              <User className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span className={`truncate ${isPrimaryNavCollapsed ? 'lg:hidden' : ''}`}>
                Profile &amp; Stats
              </span>
            </button>
            <button
              type="button"
              onClick={onSignOut}
              className="flex w-full min-h-[44px] items-center gap-3 rounded-lg px-3 py-2 text-left text-xs font-semibold text-rose-600 hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-950/30 sm:hidden"
            >
              <LogOut className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Sign out</span>
            </button>
          </div>
        </nav>
      </aside>
    </>
  );
}
