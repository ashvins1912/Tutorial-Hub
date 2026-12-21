import { ArrowRight, Compass } from 'lucide-react';
import type { TopView } from '../../store/usePatternForgeStore';
import { usePatternForgeStore } from '../../store/usePatternForgeStore';
import {
  GLOBAL_SEARCH_NAVIGATE_EVENT,
  setPendingGlobalSearchTarget,
} from '../../utils/globalSearchEngine';

export interface CanonicalRedirectCardProps {
  title: string;
  canonicalLabel: string;
  description: string;
  targetView: TopView;
  targetSubSection?: string;
  ctaLabel?: string;
  onNavigate?: () => void;
}

/**
 * Replaces duplicate studio/tab mounts with a single crisp link to the
 * canonical owner so each learning module lives in exactly one place.
 */
export function CanonicalRedirectCard({
  title,
  canonicalLabel,
  description,
  targetView,
  targetSubSection,
  ctaLabel,
  onNavigate,
}: CanonicalRedirectCardProps) {
  const setActiveView = usePatternForgeStore((s) => s.setActiveView);

  const handleOpenCanonical = () => {
    if (onNavigate) {
      onNavigate();
      return;
    }
    if (targetSubSection) {
      setPendingGlobalSearchTarget({
        view: targetView,
        subSection: targetSubSection,
        docId: `canonical:${targetView}:${targetSubSection}`,
        title,
      });
    }
    setActiveView(targetView);
    if (typeof window !== 'undefined' && targetSubSection) {
      window.dispatchEvent(new CustomEvent(GLOBAL_SEARCH_NAVIGATE_EVENT));
    }
  };

  return (
    <section
      aria-label={`Canonical home for ${title}`}
      className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
    >
      <div className="space-y-1.5 min-w-0">
        <div className="inline-flex items-center gap-1.5 text-xs font-medium text-sky-700 dark:text-sky-400">
          <Compass className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span>Canonical home · {canonicalLabel}</span>
        </div>
        <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
          {title}
        </h3>
        <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 max-w-2xl leading-relaxed">
          {description}
        </p>
      </div>
      <button
        type="button"
        onClick={handleOpenCanonical}
        className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-slate-900 dark:bg-sky-500 text-white dark:text-slate-950 px-4 py-2 text-xs font-semibold hover:bg-slate-800 dark:hover:bg-sky-400 transition-colors whitespace-nowrap shrink-0 self-start sm:self-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
      >
        <span>{ctaLabel ?? `Open in ${canonicalLabel}`}</span>
        <ArrowRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
      </button>
    </section>
  );
}
