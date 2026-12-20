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
 * Sized to stay compact (h-16 + safe-area inset) with ≥44px touch targets per tab.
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

  return (
    <nav
      aria-label="Mobile quick navigation"
      className="fixed bottom-0 left-0 right-0 z-30 border-t border-slate-200 bg-white/95 backdrop-blur-md pb-safe dark:border-slate-800 dark:bg-slate-950/95 lg:hidden"
    >
      <div className="grid h-16 grid-cols-5 items-center">
        <button
          type="button"
          onClick={() => onSelectNav('pattern-forge')}
          onTouchStart={() => prefetchMicroFrontend('pattern-forge')}
          aria-current={isLearnActive ? 'page' : undefined}
          className={`flex h-full min-h-[44px] flex-col items-center justify-center gap-0.5 text-[11px] font-medium transition-colors ${
            isLearnActive
              ? 'text-sky-600 dark:text-sky-400'
              : 'text-slate-600 dark:text-slate-400'
          }`}
        >
          <BookOpen className="h-5 w-5" aria-hidden="true" />
          <span>Learn</span>
        </button>

        <button
          type="button"
          onClick={() => onSelectNav('dsa-games')}
          onTouchStart={() => prefetchMicroFrontend('dsa-games')}
          aria-current={isArcadeActive ? 'page' : undefined}
          className={`flex h-full min-h-[44px] flex-col items-center justify-center gap-0.5 text-[11px] font-medium transition-colors ${
            isArcadeActive
              ? 'text-sky-600 dark:text-sky-400'
              : 'text-slate-600 dark:text-slate-400'
          }`}
        >
          <Gamepad2 className="h-5 w-5" aria-hidden="true" />
          <span>Arcade</span>
        </button>

        <button
          type="button"
          onClick={onOpenStudios}
          className="flex h-full min-h-[44px] flex-col items-center justify-center gap-0.5 text-[11px] font-medium text-slate-600 dark:text-slate-400"
        >
          <LayoutGrid className="h-5 w-5" aria-hidden="true" />
          <span>Studios</span>
        </button>

        <button
          type="button"
          onClick={onOpenSearch}
          className="flex h-full min-h-[44px] flex-col items-center justify-center gap-0.5 text-[11px] font-medium text-slate-600 dark:text-slate-400"
        >
          <Search className="h-5 w-5" aria-hidden="true" />
          <span>Search</span>
        </button>

        <button
          type="button"
          onClick={() => onSelectNav('profile')}
          onTouchStart={() => prefetchMicroFrontend('profile')}
          aria-current={isProfileActive ? 'page' : undefined}
          className={`flex h-full min-h-[44px] flex-col items-center justify-center gap-0.5 text-[11px] font-medium transition-colors ${
            isProfileActive
              ? 'text-sky-600 dark:text-sky-400'
              : 'text-slate-600 dark:text-slate-400'
          }`}
        >
          <User className="h-5 w-5" aria-hidden="true" />
          <span>Profile</span>
        </button>
      </div>
    </nav>
  );
}
