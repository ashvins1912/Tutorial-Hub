import React from 'react';

interface DesiRichTextProps {
  text: string;
  className?: string;
}

/**
 * Safely renders inline **bold** and `code` spans inside Desi Mental Model copy
 * as native React elements (zero raw asterisks/backticks, zero dangerouslySetInnerHTML).
 */
export const DesiRichText: React.FC<DesiRichTextProps> = ({ text, className }) => {
  if (!text) return null;

  // Match either **bold** or `inline code`
  const tokens = text.split(/(\*\*[^*]+\*\*|`[^`]+`)/g);

  return (
    <span className={className}>
      {tokens.map((token, idx) => {
        if (!token) return null;
        if (token.startsWith('**') && token.endsWith('**') && token.length > 4) {
          return (
            <strong key={idx} className="font-semibold text-slate-900 dark:text-slate-100">
              {token.slice(2, -2)}
            </strong>
          );
        }
        if (token.startsWith('`') && token.endsWith('`') && token.length > 2) {
          return (
            <code
              key={idx}
              className="font-mono text-[0.9em] px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800/90 text-slate-800 dark:text-amber-200 border border-slate-200/80 dark:border-slate-700/80"
            >
              {token.slice(1, -1)}
            </code>
          );
        }
        return <React.Fragment key={idx}>{token}</React.Fragment>;
      })}
    </span>
  );
};
