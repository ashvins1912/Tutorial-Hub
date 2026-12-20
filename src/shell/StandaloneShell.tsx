import type { ReactNode } from 'react';
import { Moon, Sun } from 'lucide-react';

interface StandaloneShellProps {
  modeLabel: string;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  onBack: () => void;
  children: ReactNode;
}

/**
 * Reusable chrome for unauthenticated standalone micro-frontends
 * (e.g. local Games Arcade and local Concept Intelligence Engine).
 */
export function StandaloneShell({
  modeLabel,
  theme,
  onToggleTheme,
  onBack,
  children,
}: StandaloneShellProps) {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100 transition-colors pb-safe">
      <div className="mx-auto max-w-[1440px] px-4 py-4 sm:px-6">
        <div className="mb-3 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={onBack}
            className="touch-target inline-flex items-center text-xs font-semibold text-slate-600 hover:text-slate-950 dark:text-slate-400 dark:hover:text-white"
          >
            ← Back to sign in
          </button>
          <div className="flex items-center gap-2">
            <span className="hidden sm:inline text-xs font-medium text-slate-500 dark:text-slate-400">
              {modeLabel}
            </span>
            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
              className="touch-target inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 hover:border-slate-400 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200"
            >
              {theme === 'light' ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
            </button>
          </div>
        </div>
        {children}
      </div>
    </div>
  );
}
