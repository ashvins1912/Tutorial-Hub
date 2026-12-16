import { SPACED_REVISION_INTERVALS } from '../../../shared/masteryEngine';
import { lessons, studyPaths } from './lessons';

type Notes = { path?: string; current: string; saved: string[]; reviews: Record<string, number[]> };
export type StudyAction =
  | { type: 'go'; id: string }
  | { type: 'goal'; path: string }
  | { type: 'bookmark'; id: string; save: boolean }
  | { type: 'practice'; id: string; at: number };

export function due(history?: number[]) {
  if (!history?.length || history.length > SPACED_REVISION_INTERVALS.length) return;
  return history[0] + SPACED_REVISION_INTERVALS[history.length - 1] * 86400000;
}
export function read(key: string, fallback?: Notes): Notes {
  const notes: Notes = { current: lessons[0].id, saved: [], reviews: {} };
  try {
    const raw = JSON.parse(localStorage.getItem(key) || '{}');
    if (studyPaths.some((p) => p.id === raw.path)) notes.path = raw.path;
    if (lessons.some((l) => l.id === raw.current)) notes.current = raw.current;
    for (const { id } of lessons) {
      if (Array.isArray(raw.saved) && raw.saved.includes(id)) notes.saved.push(id);
      const history = raw.reviews?.[id];
      if (Array.isArray(history))
        notes.reviews[id] = history
          .filter((n: unknown) => typeof n === 'number' && Number.isFinite(n) && n > 0 && n <= Date.now())
          .slice(0, SPACED_REVISION_INTERVALS.length + 1);
    }
    return notes;
  } catch {
    return fallback ?? notes;
  }
}

export function applyStudyAction(notes: Notes, action: StudyAction): Notes {
  switch (action.type) {
    case 'go':
      return { ...notes, current: action.id };
    case 'goal':
      return { ...notes, path: action.path || undefined };
    case 'bookmark': {
      const saved = new Set(notes.saved);
      if (action.save) saved.add(action.id);
      else saved.delete(action.id);
      return { ...notes, saved: [...saved] };
    }
    case 'practice': {
      const history = notes.reviews[action.id] ?? [];
      if (history.length && (due(history) ?? Infinity) > action.at) return notes;
      return { ...notes, reviews: { ...notes.reviews, [action.id]: [...history, action.at] } };
    }
  }
}
