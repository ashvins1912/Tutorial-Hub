import { ArrowLeft, Lock } from 'lucide-react';
import { BADGES_CATALOG } from '../data/badges';
import type { BadgeRarity } from '../types';
import { BadgeIcon } from './BadgeIcon';

const RARITY_STYLES: Record<
  BadgeRarity,
  {
    unlockedWrap: string;
    iconBox: string;
    label: string;
    text: string;
  }
> = {
  core: {
    unlockedWrap:
      'border-sky-300 bg-sky-50/60 dark:border-sky-800 dark:bg-sky-950/30',
    iconBox:
      'bg-sky-600 text-white dark:bg-sky-500 dark:text-slate-950',
    label: 'Core',
    text: 'text-sky-700 dark:text-sky-300',
  },
  rare: {
    unlockedWrap:
      'border-indigo-300 bg-indigo-50/60 dark:border-indigo-800 dark:bg-indigo-950/30',
    iconBox:
      'bg-indigo-600 text-white dark:bg-indigo-500 dark:text-slate-950',
    label: 'Rare',
    text: 'text-indigo-700 dark:text-indigo-300',
  },
  legendary: {
    unlockedWrap:
      'border-amber-300 bg-amber-50/70 dark:border-amber-700 dark:bg-amber-950/30',
    iconBox:
      'bg-amber-500 text-slate-950 dark:bg-amber-400 dark:text-slate-950',
    label: 'Master',
    text: 'text-amber-700 dark:text-amber-300',
  },
};

export function BadgesGalleryView({
  unlockedBadgeIds,
  onBack,
}: {
  unlockedBadgeIds: string[];
  onBack: () => void;
}) {
  const unlockedSet = new Set(unlockedBadgeIds);
  const pct = Math.round((unlockedSet.size / BADGES_CATALOG.length) * 100);

  return (
    <section className="space-y-5" aria-label="Achievement Badges Gallery">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-200 px-3 text-xs font-semibold text-slate-700 hover:border-sky-500 hover:text-slate-950 dark:border-slate-700 dark:text-slate-200 dark:hover:text-white whitespace-nowrap shrink-0"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            Back to Missions
          </button>
          <div>
            <h2 className="font-display text-lg font-bold text-slate-900 dark:text-slate-100">
              Badge Trophy Shelf
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Earned through clean reasoning clears, optimal time/space code judgments, and streaks.
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <div className="text-right">
            <div className="font-display text-2xl font-bold tabular-nums text-slate-900 dark:text-slate-100 leading-none">
              {unlockedSet.size}/{BADGES_CATALOG.length}
            </div>
            <div className="text-[11px] font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400">
              {pct}% Unlocked
            </div>
          </div>
        </div>
      </div>

      <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800" aria-hidden="true">
        <div
          className="h-full rounded-full bg-emerald-500 transition-all duration-300"
          style={{ width: `${pct}%` }}
        />
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {BADGES_CATALOG.map((badge) => {
          const isUnlocked = unlockedSet.has(badge.id);
          const style = RARITY_STYLES[badge.rarity];
          return (
            <article
              key={badge.id}
              className={`flex flex-col justify-between gap-3 rounded-xl border p-4 transition-colors ${
                isUnlocked
                  ? style.unlockedWrap
                  : 'border-slate-200 bg-white/70 opacity-85 dark:border-slate-800 dark:bg-slate-900/60'
              }`}
            >
              <div className="flex items-start gap-3">
                <div
                  className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-lg ${
                    isUnlocked
                      ? style.iconBox
                      : 'bg-slate-200 text-slate-500 dark:bg-slate-800 dark:text-slate-400'
                  }`}
                >
                  {isUnlocked ? (
                    <BadgeIcon iconKey={badge.iconKey} className="h-5 w-5" />
                  ) : (
                    <Lock className="h-4 w-4" aria-hidden="true" />
                  )}
                </div>
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100 truncate">
                      {badge.title}
                    </h3>
                    <span
                      className={`text-[11px] font-semibold uppercase tracking-wide shrink-0 ${
                        isUnlocked ? style.text : 'text-slate-400 dark:text-slate-500'
                      }`}
                    >
                      {isUnlocked ? `Earned · ${style.label}` : `Locked · ${style.label}`}
                    </span>
                  </div>
                  <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                    {badge.description}
                  </p>
                </div>
              </div>
              <div className="border-t border-slate-200/80 pt-2 text-[11px] font-medium text-slate-600 dark:border-slate-700/80 dark:text-slate-400">
                Unlock rule: {badge.ruleText}
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
