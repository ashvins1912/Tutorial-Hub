import { LogOut, User, X } from 'lucide-react';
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

/**
 * Collapsible desktop navigation rail + mobile slide-over drawer.
 * Automatically prefetches lazy micro-frontend chunks on hover/focus.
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
  return (
    <aside
      id="primary-sidebar-navigation"
      className={`${
        isMobileNavOpen ? 'block' : 'hidden'
      } min-w-0 self-start rounded-xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900 lg:sticky lg:top-20 lg:block lg:max-h-[calc(100vh-6rem)] lg:overflow-y-auto`}
    >
      <div className="flex items-center justify-between border-b border-slate-100 px-3 py-3 dark:border-slate-800 lg:hidden">
        <div className="text-xs font-semibold text-slate-700 dark:text-slate-200">
          All Studios ({PRIMARY_NAV_MANIFEST.length})
        </div>
        <button
          type="button"
          onClick={onCloseMobileNav}
          aria-label="Close navigation menu"
          className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800 lg:hidden"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
      <nav aria-label="Primary navigation" className="space-y-1 p-2">
        {PRIMARY_NAV_MANIFEST.map((item) => {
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
              className={`flex w-full min-h-[40px] lg:min-h-0 items-center gap-3 rounded-lg px-3 py-2.5 text-left text-xs font-semibold transition-colors ${
                isPrimaryNavCollapsed ? 'lg:justify-center lg:px-0' : ''
              } ${
                isActive
                  ? 'bg-sky-600 text-white shadow-sm dark:bg-sky-500 dark:text-slate-950'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-950 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white'
              }`}
            >
              <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span className={isPrimaryNavCollapsed ? 'lg:hidden' : ''}>{item.label}</span>
            </button>
          );
        })}
        <button
          type="button"
          onClick={() => onSelectNav('profile')}
          onMouseEnter={() => prefetchMicroFrontend('profile')}
          onFocus={() => prefetchMicroFrontend('profile')}
          aria-current={activeView === 'profile' ? 'page' : undefined}
          title={isPrimaryNavCollapsed ? 'Profile & Stats' : undefined}
          className={`flex w-full min-h-[40px] lg:min-h-0 items-center gap-3 rounded-lg px-3 py-2.5 text-left text-xs font-semibold transition-colors ${
            isPrimaryNavCollapsed ? 'lg:justify-center lg:px-0' : ''
          } ${
            activeView === 'profile'
              ? 'bg-sky-600 text-white dark:bg-sky-500 dark:text-slate-950'
              : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
          }`}
        >
          <User className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span className={isPrimaryNavCollapsed ? 'lg:hidden' : ''}>Profile &amp; Stats</span>
        </button>
        <button
          type="button"
          onClick={onSignOut}
          className="flex w-full min-h-[44px] items-center gap-3 rounded-lg px-3 py-2.5 text-left text-xs font-semibold text-rose-600 hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-950/30 sm:hidden"
        >
          <LogOut className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>Sign out</span>
        </button>
      </nav>
    </aside>
  );
}
