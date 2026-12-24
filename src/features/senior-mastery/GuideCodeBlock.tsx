import { useMemo, useState } from 'react';
import { Check, Copy } from 'lucide-react';

interface GuideCodeBlockProps {
  code: string;
  label?: string;
  language?: string;
  showLineNumbers?: boolean;
}

export function GuideCodeBlock({
  code,
  label,
  language = 'text',
  showLineNumbers,
}: GuideCodeBlockProps) {
  const [copied, setCopied] = useState(false);

  const lines = useMemo(() => code.replace(/\n$/, '').split('\n'), [code]);
  const displayNumbers =
    showLineNumbers ?? (lines.length >= 2 && language !== 'diagram' && language !== 'text');

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="min-w-0 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-950 text-slate-100 overflow-hidden shadow-sm">
      <div className="flex items-center justify-between gap-2 px-3.5 py-2 border-b border-slate-800 bg-slate-900/95 text-xs">
        <div className="flex items-center gap-2 min-w-0">
          <span className="truncate font-medium text-slate-200">{label ?? language}</span>
          {label && (
            <span className="hidden sm:inline-block rounded bg-slate-800 px-1.5 py-0.5 text-[10px] font-mono uppercase tracking-wide text-slate-300 shrink-0">
              {language}
            </span>
          )}
        </div>
        <button
          type="button"
          onClick={handleCopy}
          aria-label={label ? `Copy ${label}` : 'Copy code'}
          className="inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium text-slate-300 hover:text-white hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
        >
          {copied ? (
            <>
              <Check className="w-3.5 h-3.5 text-emerald-400" aria-hidden="true" />
              <span className="text-emerald-300">Copied</span>
            </>
          ) : (
            <>
              <Copy className="w-3.5 h-3.5" aria-hidden="true" />
              Copy
            </>
          )}
        </button>
      </div>
      <div className="overflow-x-auto max-w-full">
        {displayNumbers ? (
          <pre className="py-3.5 text-[13px] font-mono leading-6 min-w-max">
            <code data-language={language} className="block">
              {lines.map((line, idx) => (
                <div
                  key={idx}
                  className="grid grid-cols-[2.75rem_minmax(0,1fr)] px-3.5 hover:bg-slate-900/60"
                >
                  <span
                    aria-hidden="true"
                    className="select-none text-right pr-3.5 text-slate-500 tabular-nums text-xs leading-6"
                  >
                    {idx + 1}
                  </span>
                  <span className="whitespace-pre text-slate-100">{line || ' '}</span>
                </div>
              ))}
            </code>
          </pre>
        ) : (
          <pre className="p-4 text-[13px] font-mono leading-6 max-w-full">
            <code data-language={language}>{code}</code>
          </pre>
        )}
      </div>
    </div>
  );
}
