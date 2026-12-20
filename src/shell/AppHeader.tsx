import {
  ArrowLeft,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  LogOut,
  Menu,
  Moon,
  Plus,
  Sun,
  User,
  X,
} from 'lucide-react';
import type { TopView } from '../store/usePatternForgeStore';
import { hrefFor } from '../features/library/navigation';
import { studyHref } from '../features/start/version';

interface AppHeaderProps {
  libraryEnabled: boolean;
  libraryHome: boolean;
  activeView: TopView;
  theme: 'light' | 'dark';
  userName: string;
  currentTier: string;
  isMobileNavOpen: boolean;
  isPrimaryNavCollapsed: boolean;
  onBrandClick: () => void;
  onToggleMobileNav: () => void;
  onToggleDesktopNav: () => void;
  onOpenProfile: () => void;
  onSignOut: () => void;
  onToggleTheme: () => void;
  onOpenAddCustomProblem: () => void;
  onOpenDrillModal: () => void;
}

/**
 * Responsive App Shell Header — compact 56px mobile height (≤15% sticky budget)
 * with single-line controls and ≥40–44px accessible touch targets.
 */
export function AppHeader({
  libraryEnabled,
  libraryHome,
  activeView,
  theme,
  userName,
  currentTier,
  isMobileNavOpen,
  isPrimaryNavCollapsed,
  onBrandClick,
  onToggleMobileNav,
  onToggleDesktopNav,
  onOpenProfile,
  onSignOut,
  onToggleTheme,
  onOpenAddCustomProblem,
  onOpenDrillModal,
}: AppHeaderProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur-sm dark:border-slate-800 dark:bg-slate-950/95 pt-safe">
      <div className="mx-auto flex h-14 max-w-[1920px] items-center justify-between gap-2 px-3 sm:h-16 sm:px-6">
        <div className="flex min-w-0 items-center gap-2 sm:gap-3">
          <button
            type="button"
            onClick={onToggleMobileNav}
            aria-label={isMobileNavOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={isMobileNavOpen}
            aria-controls="primary-sidebar-navigation"
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-100 dark:border-slate-800 dark:text-slate-200 dark:hover:bg-slate-900 lg:hidden"
          >
            {isMobileNavOpen ? (
              <X className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Menu className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
          <button
            type="button"
            onClick={onToggleDesktopNav}
            aria-label={isPrimaryNavCollapsed ? 'Expand left navigation' : 'Collapse left navigation'}
            aria-expanded={!isPrimaryNavCollapsed}
            aria-controls="primary-sidebar-navigation"
            className="hidden h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-100 dark:border-slate-800 dark:text-slate-200 dark:hover:bg-slate-900 lg:inline-flex"
          >
            {isPrimaryNavCollapsed ? (
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            ) : (
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
          <button
            type="button"
            onClick={onBrandClick}
            className="truncate whitespace-nowrap shrink-0 text-left text-base font-display font-bold tracking-tight text-slate-900 dark:text-slate-100 sm:text-lg"
          >
            {libraryEnabled ? 'Tutorial Hub · V2' : 'PatternForge DSA'}
          </button>
          <nav
            aria-label="Application version"
            className="hidden md:flex rounded-xl bg-slate-100 p-1 text-xs font-semibold dark:bg-slate-800 shrink-0"
          >
            {libraryEnabled ? (
              <>
                <a
                  data-library
                  href={studyHref}
                  aria-current={libraryHome ? 'page' : undefined}
                  className="whitespace-nowrap rounded-lg px-2.5 py-1.5 aria-current:bg-teal-800 aria-current:text-white"
                >
                  Library
                </a>
                <a
                  data-library
                  href={hrefFor({ view: 'start' })}
                  aria-current={activeView === 'start' && !libraryHome ? 'page' : undefined}
                  className="whitespace-nowrap rounded-lg px-2.5 py-1.5 aria-current:bg-teal-800 aria-current:text-white"
                >
                  Guided study
                </a>
                <a
                  href={window.location.pathname}
                  className="whitespace-nowrap rounded-lg px-2.5 py-1.5 hover:underline"
                >
                  Current app
                </a>
              </>
            ) : activeView === 'start' ? (
              <a
                href={window.location.pathname}
                className="flex items-center gap-1 whitespace-nowrap rounded-lg px-2.5 py-1.5 hover:bg-white dark:hover:bg-slate-700"
              >
                <ArrowLeft className="size-3.5" aria-hidden="true" /> Current app
              </a>
            ) : (
              <a
                href={studyHref}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1 whitespace-nowrap rounded-lg bg-teal-800 px-2.5 py-1.5 text-white hover:bg-teal-700 focus-visible:outline-2 focus-visible:outline-offset-2"
              >
                New version <ArrowUpRight className="size-3.5" aria-hidden="true" />
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
            )}
          </nav>
        </div>

        <div className="flex min-w-0 items-center gap-1.5 sm:gap-2 shrink-0">
          <button
            type="button"
            onClick={onOpenProfile}
            aria-label="Open profile and statistics"
            className={`inline-flex h-10 items-center gap-1.5 sm:h-9 sm:gap-2 rounded-lg border px-2.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
              activeView === 'profile'
                ? 'border-sky-500 bg-sky-50 dark:bg-sky-950/50 text-sky-800 dark:text-sky-200'
                : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:border-slate-300 dark:hover:border-slate-700'
            }`}
          >
            <User className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span className="hidden xl:inline max-w-28 truncate">{userName}</span>
            <span className="hidden 2xl:inline text-slate-400" aria-hidden="true">
              ·
            </span>
            <span className="hidden 2xl:inline font-mono tabular-nums text-sky-700 dark:text-sky-400">
              {currentTier}
            </span>
          </button>
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 hover:border-slate-300 sm:h-9 sm:w-9 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:border-slate-700"
          >
            {theme === 'light' ? (
              <Moon className="w-4 h-4" aria-hidden="true" />
            ) : (
              <Sun className="w-4 h-4" aria-hidden="true" />
            )}
          </button>
          <button
            type="button"
            onClick={onOpenAddCustomProblem}
            aria-label="Add Custom Problem"
            className="hidden sm:inline-flex h-9 items-center gap-1.5 px-3 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 text-xs font-semibold hover:border-sky-500 dark:hover:border-sky-400 transition-colors whitespace-nowrap shrink-0"
          >
            <Plus className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400 shrink-0" aria-hidden="true" />
            <span className="hidden lg:inline">Add Custom Problem</span>
            <span className="lg:hidden">Add</span>
          </button>
          <button
            type="button"
            onClick={onOpenDrillModal}
            className="h-10 px-3 sm:h-9 sm:px-3.5 rounded-lg bg-slate-900 dark:bg-sky-500 text-white dark:text-slate-950 text-xs font-semibold hover:bg-slate-800 dark:hover:bg-sky-400 transition-colors whitespace-nowrap shrink-0"
          >
            <span className="sm:hidden">Drill</span>
            <span className="hidden sm:inline">60s Pattern Drill</span>
          </button>
          <button
            type="button"
            onClick={onSignOut}
            aria-label="Sign out"
            className="hidden sm:inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-800 px-3 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:border-rose-400 whitespace-nowrap shrink-0"
          >
            <LogOut className="w-3.5 h-3.5 md:hidden" aria-hidden="true" />
            <span className="hidden md:inline">Sign out</span>
          </button>
        </div>
      </div>
    </header>
  );
}
