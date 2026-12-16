import { useCallback, useEffect, useState, type MouseEvent } from 'react';
import type { TopView } from '../../store/usePatternForgeStore';
import { hrefFor, isVersionTwo, parseLocation, type Destination } from './navigation';

// Keep the original home, share links and published lessons independent of library URLs.
export function useLibrary(view: TopView, select: (view: TopView) => void) {
  const [enabled] = useState(() => isVersionTwo(window.location.search));
  const [location, setLocation] = useState<Destination>(() =>
    enabled ? parseLocation(window.location.search) : {},
  );
  const visit = useCallback(
    (next: Destination, replace = false) => {
      const href = hrefFor(next);
      if (window.location.search !== href)
        window.history[replace ? 'replaceState' : 'pushState'](null, '', href);
      setLocation(next);
      select(next.view ?? 'start');
      if (!replace) window.scrollTo(0, 0);
    },
    [select],
  );

  useEffect(() => {
    if (!enabled) return;
    function restore() {
      const next = parseLocation(window.location.search);
      setLocation(next);
      select(next.view ?? 'start');
    }
    window.addEventListener('popstate', restore);
    return () => window.removeEventListener('popstate', restore);
  }, [enabled, select]);

  // Studio buttons, dialogs and global search can also change the shared Zustand view.
  useEffect(() => {
    if (enabled && (location.view ?? 'start') !== view) visit({ view });
  }, [enabled, view, location, visit]);

  function follow(event: MouseEvent) {
    if (
      !enabled ||
      event.defaultPrevented ||
      event.button !== 0 ||
      event.ctrlKey ||
      event.metaKey ||
      event.shiftKey ||
      event.altKey
    )
      return;
    const link = (event.target as Element).closest<HTMLAnchorElement>('a[data-library]');
    if (!link) return;
    event.preventDefault();
    visit(parseLocation(link.search));
  }
  return { enabled, location, visit, follow, home: enabled && !location.view && view === 'start' };
}
