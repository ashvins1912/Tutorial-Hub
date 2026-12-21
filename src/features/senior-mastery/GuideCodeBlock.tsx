import { useState } from 'react';
import { Check, Copy } from 'lucide-react';

interface GuideCodeBlockProps {
  code: string;
  label?: string;
  language?: string;
}

export function GuideCodeBlock({ code, label, language = 'text' }: GuideCodeBlockProps) {
  const [copied, setCopied] = useState(false);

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
    <div className="min-w-0 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-950 text-slate-100 overflow-hidden">
      <div className="flex items-center justify-between gap-2 px-3 py-2 border-b border-slate-800 bg-slate-900/90 text-xs">
        <span className="truncate font-medium text-slate-300">{label ?? language}</span>
        <button
          type="button"
          onClick={handleCopy}
          aria-label={label ? `Copy ${label}` : 'Copy code'}
          className="inline-flex items-center gap-1.5 rounded px-2 py-1 text-xs font-medium text-slate-300 hover:text-white hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
        >
          {copied ? (
            <>
              <Check className="w-3.5 h-3.5 text-emerald-400" aria-hidden="true" />
              Copied
            </>
          ) : (
            <>
              <Copy className="w-3.5 h-3.5" aria-hidden="true" />
              Copy
            </>
          )}
        </button>
      </div>
      <pre className="p-3.5 text-xs font-mono leading-relaxed overflow-x-auto max-w-full">
        <code data-language={language}>{code}</code>
      </pre>
    </div>
  );
}
