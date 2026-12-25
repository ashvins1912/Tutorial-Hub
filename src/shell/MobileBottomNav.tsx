import { BookOpen, Gamepad2, LayoutGrid, Search, User } from 'lucide-react';
import type { TopView } from '../store/usePatternForgeStore';
import { prefetchMicroFrontend } from './microFrontends';

interface MobileBottomNavProps {
  activeView: TopView;
  onSelectNav: (id: TopView) => void;
  onOpenStudios: () => void;
  onOpenSearch: () => void;
}

/**
 * Native-app-ready Thumb-Zone Bottom Tab Bar (< 1024px viewports only).
 * Uses flexible vertical padding + safe-area inset so icons and labels never clip or overlap.
 */
export function MobileBottomNav({
  activeView,
  onSelectNav,
  onOpenStudios,
  onOpenSearch,
}: MobileBottomNavProps) {
  const isLearnActive =
    activeView === 'pattern-forge' ||
    activeView === 'workspace' ||
    activeView === 'start' ||
    activeView === 'algorithms';
  const isArcadeActive = activeView === 'dsa-games';
  const isProfileActive = activeView === 'profile';

  const tabClass = (active: boolean) =>
    `flex min-h-[52px] min-w-0 flex-col items-center justify-center gap-1 px-1 py-1.5 text-[11px] leading-none font-medium transition-colors ${
      active
        ? 'text-sky-600 dark:text-sky-400'
        : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
    }`;

  return (
    <nav
      aria-label="Mobile quick navigation"
      className="fixed bottom-0 left-0 right-0 z-30 border-t border-slate-200 bg-white/95 backdrop-blur-md pb-safe dark:border-slate-800 dark:bg-slate-950/95 lg:hidden"
    >
      <div className="grid min-h-[60px] grid-cols-5 items-stretch">
        <button
          type="button"
          onClick={() => onSelectNav('pattern-forge')}
          onTouchStart={() => prefetchMicroFrontend('pattern-forge')}
          aria-current={isLearnActive ? 'page' : undefined}
          className={tabClass(isLearnActive)}
        >
          <BookOpen className="h-5 w-5 shrink-0" aria-hidden="true" />
          <span className="max-w-full truncate">Learn</span>
        </button>

        <button
          type="button"
          onClick={() => onSelectNav('dsa-games')}
          onTouchStart={() => prefetchMicroFrontend('dsa-games')}
          aria-current={isArcadeActive ? 'page' : undefined}
          className={tabClass(isArcadeActive)}
        >
          <Gamepad2 className="h-5 w-5 shrink-0" aria-hidden="true" />
          <span className="max-w-full truncate">Arcade</span>
        </button>

        <button
          type="button"
          onClick={onOpenStudios}
          className={tabClass(false)}
        >
          <LayoutGrid className="h-5 w-5 shrink-0" aria-hidden="true" />
          <span className="max-w-full truncate">Studios</span>
        </button>

        <button
          type="button"
          onClick={onOpenSearch}
          className={tabClass(false)}
        >
          <Search className="h-5 w-5 shrink-0" aria-hidden="true" />
          <span className="max-w-full truncate">Search</span>
        </button>

        <button
          type="button"
          onClick={() => onSelectNav('profile')}
          onTouchStart={() => prefetchMicroFrontend('profile')}
          aria-current={isProfileActive ? 'page' : undefined}
          className={tabClass(isProfileActive)}
        >
          <User className="h-5 w-5 shrink-0" aria-hidden="true" />
          <span className="max-w-full truncate">Profile</span>
        </button>
      </div>
    </nav>
  );
}
