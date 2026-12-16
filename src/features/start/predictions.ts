// Compare the displayed Python representation. Preserve whitespace inside quoted strings.
export function matchesOutput(input: string, expected: string) {
  function compact(text: string) {
    let result = '',
      quote = '',
      escaped = false;
    for (const char of text) {
      if (!quote && /\s/.test(char)) {
        // Only ignore formatting around separators and delimiters. Keep "1 2" distinct from "12".
        if (!/[\[({,]/.test(result.slice(-1))) result += ' ';
        continue;
      }
      if (!quote && /[\])},]/.test(char)) result = result.trimEnd();
      result += char;
      if (escaped) escaped = false;
      else if (quote && char === '\\') escaped = true;
      else if (quote === char) quote = '';
      else if (!quote && (char === "'" || char === '"')) quote = char;
    }
    return result.trim();
  }
  return compact(input) === compact(expected);
}

export function pythonDownload(example: { lines: string[]; cases: string[][] }) {
  return [...example.lines, '', ...example.cases.map(([call]) => 'print(repr(' + call + '))'), ''].join('\n');
}
