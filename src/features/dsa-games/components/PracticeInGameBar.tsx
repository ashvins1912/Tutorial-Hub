import { ArrowRight, BrainCircuit, Database, Gamepad2, Server } from 'lucide-react';
import type { TopView } from '../../../store/usePatternForgeStore';
import { VIEW_TO_GAME_LINKS, type GameLaunchTarget } from '../data/contentGameLinks';
import type { GameModeId } from '../types';

function modeIcon(mode: GameModeId) {
  switch (mode) {
    case 'system-design':
      return Server;
    case 'sql':
      return Database;
    case 'quiz':
      return BrainCircuit;
    default:
      return Gamepad2;
  }
}

export function PracticeInGameBar({
  view,
  onLaunchGame,
  className = '',
}: {
  view: Exclude<TopView, 'dsa-games'>;
  onLaunchGame: (target: GameLaunchTarget) => void;
  className?: string;
}) {
  const rec = VIEW_TO_GAME_LINKS[view];
  if (!rec) return null;

  const PrimaryIcon = modeIcon(rec.target.mode);
  const SecondaryIcon = rec.secondaryTarget ? modeIcon(rec.secondaryTarget.mode) : null;

  return (
    <aside
      aria-label="Practice this topic in Games Arcade"
      className={`flex flex-wrap items-center justify-between gap-3 rounded-xl border border-indigo-200 bg-indigo-50/60 px-4 py-2.5 dark:border-indigo-900/70 dark:bg-indigo-950/30 ${className}`}
    >
      <div className="flex min-w-0 items-center gap-2.5">
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-indigo-600 text-white dark:bg-indigo-500 dark:text-slate-950">
          <PrimaryIcon className="h-4 w-4" aria-hidden="true" />
        </div>
        <div className="min-w-0">
          <div className="text-xs font-bold text-slate-900 dark:text-slate-100 truncate">
            {rec.headline}
          </div>
          <p className="text-[11px] text-slate-600 dark:text-slate-300 truncate">
            {rec.description}
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2 shrink-0">
        {rec.secondaryCta && rec.secondaryTarget && SecondaryIcon && (
          <button
            type="button"
            onClick={() => onLaunchGame(rec.secondaryTarget!)}
            className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-indigo-300 bg-white px-3 text-xs font-semibold text-indigo-800 hover:bg-indigo-100 dark:border-indigo-800 dark:bg-slate-900 dark:text-indigo-200 dark:hover:bg-indigo-950 whitespace-nowrap"
          >
            <SecondaryIcon className="h-3.5 w-3.5" aria-hidden="true" />
            {rec.secondaryCta}
          </button>
        )}
        <button
          type="button"
          onClick={() => onLaunchGame(rec.target)}
          className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-indigo-600 px-3 text-xs font-bold text-white hover:bg-indigo-500 dark:bg-indigo-500 dark:text-slate-950 dark:hover:bg-indigo-400 whitespace-nowrap"
        >
          {rec.primaryCta}
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </div>
    </aside>
  );
}
