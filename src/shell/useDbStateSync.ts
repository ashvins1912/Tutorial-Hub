import { useEffect } from 'react';
import { apiFetch } from '../lib/apiFetch';
import { usePatternForgeStore, type PatternForgeState } from '../store/usePatternForgeStore';

interface UseDbStateSyncOptions<T> {
  stateKey: string;
  debounceMs: number;
  select: (state: PatternForgeState) => T;
  isEqual?: (a: T, b: T) => boolean;
  onHydrate: (value: unknown) => void;
  /** If true, writes are allowed even if the initial GET fails (e.g. UI preferences). */
  allowWriteAfterLoadFailure?: boolean;
}

/**
 * Reusable debounced Zustand ↔ backend DB sync hook.
 * Eliminates duplicated hydration/subscription boilerplate in the App Shell.
 */
export function useDbStateSync<T>({
  stateKey,
  debounceMs,
  select,
  isEqual = Object.is,
  onHydrate,
  allowWriteAfterLoadFailure = false,
}: UseDbStateSyncOptions<T>): void {
  useEffect(() => {
    let hydrated = false;
    let saveTimer: number | undefined;
    let previousSlice = select(usePatternForgeStore.getState());

    const unsubscribe = usePatternForgeStore.subscribe((state) => {
      const nextSlice = select(state);
      if (!hydrated || isEqual(nextSlice, previousSlice)) {
        previousSlice = nextSlice;
        return;
      }
      previousSlice = nextSlice;

      window.clearTimeout(saveTimer);
      saveTimer = window.setTimeout(() => {
        void apiFetch(`/api/user-state/${encodeURIComponent(stateKey)}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ value: nextSlice }),
        })
          .then((res) => {
            if (res.ok && typeof window !== 'undefined') {
              window.dispatchEvent(
                new CustomEvent('patternforge:db-sync', {
                  detail: { stateKey },
                })
              );
            }
          })
          .catch(() => {});
      }, debounceMs);
    });

    apiFetch(`/api/user-state/${encodeURIComponent(stateKey)}`)
      .then(async (response) => {
        if (!response.ok) {
          throw new Error(`Unable to load saved ${stateKey}.`);
        }
        const payload = await response.json();
        if (payload?.value !== undefined) {
          onHydrate(payload.value);
          previousSlice = select(usePatternForgeStore.getState());
        }
        hydrated = true;
      })
      .catch(() => {
        if (allowWriteAfterLoadFailure) {
          hydrated = true;
        }
      });

    return () => {
      unsubscribe();
      window.clearTimeout(saveTimer);
    };
    // Hook runs once per mounted App shell; callers pass stable module-level callbacks
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stateKey]);
}
