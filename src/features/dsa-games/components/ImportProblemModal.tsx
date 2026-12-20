import { useEffect, useState } from 'react';
import { ExternalLink, Globe, Loader2, Sparkles, X } from 'lucide-react';
import { convertProblemOffline } from '../engine/offlineProblemConverter';
import type { DsaGameChallenge } from '../types';

interface ImportProblemModalProps {
  open: boolean;
  onClose: () => void;
  onImported: (challenge: DsaGameChallenge) => void;
}

const SOURCES = [
  { id: 'LeetCode', label: 'LeetCode', placeholder: 'e.g. Best Time to Buy and Sell Stock' },
  { id: 'GeeksforGeeks', label: 'GeeksforGeeks', placeholder: 'e.g. Stock Span Problem' },
  { id: 'NeetCode', label: 'NeetCode', placeholder: 'e.g. Top K Frequent Elements' },
  { id: 'TakeUForward', label: 'TakeUForward', placeholder: 'e.g. Next Permutation' },
  { id: 'Web URL / Custom', label: 'Any Web URL', placeholder: 'https://leetcode.com/problems/...' },
];

export function ImportProblemModal({ open, onClose, onImported }: ImportProblemModalProps) {
  const [platform, setPlatform] = useState(SOURCES[0].id);
  const [query, setQuery] = useState('');
  const [url, setUrl] = useState('');
  const [statement, setStatement] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [preview, setPreview] = useState<DsaGameChallenge | null>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const activeSource = SOURCES.find((s) => s.id === platform) ?? SOURCES[0];

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = query.trim();
    if (!trimmed) {
      setError('Enter a problem title, slug, or link to convert into a playable mission.');
      return;
    }

    setLoading(true);
    setError(null);
    setPreview(null);

    try {
      // 100% free, instant, zero-LLM, zero-integration local match against 28 DSA patterns + 94 algorithms + built-in Arcade challenges
      const localChallenge = convertProblemOffline({
        platform,
        query: trimmed,
        url: url.trim() || undefined,
        statement: statement.trim() || undefined,
      });
      setPreview(localChallenge);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to convert problem locally.');
    } finally {
      setLoading(false);
    }
  };

  const handleAddToArcade = () => {
    if (!preview) return;
    onImported(preview);
    setPreview(null);
    setQuery('');
    setUrl('');
    setStatement('');
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="import-problem-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm"
    >
      <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-slate-700 dark:bg-slate-900">
        <div className="flex items-start justify-between gap-4 border-b border-slate-200 pb-4 dark:border-slate-700">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-100 text-indigo-700 dark:bg-indigo-900/50 dark:text-indigo-300">
              <Globe className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <h2
                id="import-problem-title"
                className="font-display text-lg font-bold text-slate-900 dark:text-white"
              >
                Import Problem to Game
              </h2>
              <p className="text-xs text-slate-600 dark:text-slate-400">
                100% free &amp; instant offline match — converts any LeetCode, GFG, NeetCode, or TUF problem using all 28 DSA patterns &amp; 94 local algorithm guides (no API key or LLM needed)
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close import modal"
            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleGenerate} className="mt-4 space-y-4">
          <div>
            <span className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Source Platform
            </span>
            <div className="mt-2 flex flex-wrap gap-2">
              {SOURCES.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setPlatform(s.id)}
                  className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${
                    platform === s.id
                      ? 'border-indigo-600 bg-indigo-600 text-white'
                      : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-slate-300 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
                  }`}
                >
                  {s.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label
              htmlFor="import-query-input"
              className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
            >
              Problem Name or Slug
            </label>
            <input
              id="import-query-input"
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={activeSource.placeholder}
              className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            />
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label
                htmlFor="import-url-input"
                className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
              >
                Source URL (optional)
              </label>
              <input
                id="import-url-input"
                type="url"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                placeholder="https://..."
                className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
              />
            </div>
            <div>
              <label
                htmlFor="import-statement-input"
                className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
              >
                Extra Details / Constraints (optional)
              </label>
              <input
                id="import-statement-input"
                type="text"
                value={statement}
                onChange={(e) => setStatement(e.target.value)}
                placeholder="Paste brief problem text if needed"
                className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
              />
            </div>
          </div>

          {error && (
            <div
              role="alert"
              className="rounded-lg border border-rose-300 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-800 dark:border-rose-800 dark:bg-rose-950/60 dark:text-rose-200"
            >
              {error}
            </div>
          )}

          {preview && (
            <div className="rounded-xl border border-emerald-300 bg-emerald-50/70 p-4 dark:border-emerald-800 dark:bg-emerald-950/30">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
                  Ready: {preview.title}
                </h3>
                <span className="font-mono text-xs font-semibold text-emerald-700 dark:text-emerald-300">
                  {preview.pattern} · {preview.targetTime} / {preview.targetSpace}
                </span>
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-700 dark:text-slate-300">
                {preview.summary}
              </p>
              <div className="mt-2 flex flex-wrap gap-3 text-xs text-slate-600 dark:text-slate-400">
                <span>{preview.foundationCards.length} foundation cards</span>
                <span>{preview.pipelineBlocks.length} pipeline blocks</span>
                <span>{preview.testCases.length} judged tests</span>
              </div>
              {preview.sourceMeta?.citations && preview.sourceMeta.citations.length > 0 && (
                <div className="mt-3 border-t border-emerald-200 pt-2.5 dark:border-emerald-800/60">
                  <div className="text-[11px] font-semibold uppercase tracking-wide text-slate-600 dark:text-slate-400">
                    Matched Knowledge Sources
                  </div>
                  <div className="mt-1.5 flex flex-wrap gap-2">
                    {preview.sourceMeta.citations.slice(0, 4).map((c) =>
                      c.url.startsWith('#local-') ? (
                        <span
                          key={c.title}
                          className="inline-flex items-center gap-1 rounded-md border border-emerald-300 bg-white px-2 py-0.5 text-[11px] font-medium text-emerald-800 dark:border-emerald-700 dark:bg-slate-900 dark:text-emerald-300"
                        >
                          {c.title.slice(0, 44)}
                        </span>
                      ) : (
                        <a
                          key={c.url}
                          href={c.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 rounded-md border border-emerald-300 bg-white px-2 py-0.5 text-[11px] font-medium text-emerald-800 hover:bg-emerald-100 dark:border-emerald-700 dark:bg-slate-900 dark:text-emerald-300"
                        >
                          <ExternalLink className="h-3 w-3" aria-hidden="true" />
                          {c.title.slice(0, 36)}
                        </a>
                      ),
                    )}
                  </div>
                </div>
              )}
            </div>
          )}

          <div className="flex flex-wrap items-center justify-end gap-2 border-t border-slate-200 pt-4 dark:border-slate-700">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              Cancel
            </button>
            {preview ? (
              <button
                type="button"
                onClick={handleAddToArcade}
                className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-700"
              >
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                Save & Play Mission
              </button>
            ) : (
              <button
                type="submit"
                disabled={loading}
                className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
              >
                {loading ? (
                  <>
                    <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                    Searching & Building Game...
                  </>
                ) : (
                  <>
                    <Globe className="h-3.5 w-3.5" aria-hidden="true" />
                    Convert to Playable Game
                  </>
                )}
              </button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}
