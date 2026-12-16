// Opt-in network check. A successful download still needs human review for relevance.
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { activities } from '../src/features/start/studioActivities.ts';
import { lessons } from '../src/features/start/lessons.ts';
import { aiGuides, dsaGuides } from '../src/features/start/guides.ts';

const fetchDocument = promisify(execFile);
const readings = [
  ...lessons.map((l) => l.reading.url),
  ...Object.values(activities).map((a) => a[6]),
  ...Object.values(aiGuides).map((g) => g.url),
  ...Object.values(dsaGuides).map((g) => g.url),
];
const documents = new Map();
for (const link of new Set(readings)) {
  const url = new URL(link);
  if (url.protocol !== 'https:') throw Error(link);
  const anchor = decodeURIComponent(url.hash.slice(1));
  url.hash = '';
  if (!documents.has(url.href)) documents.set(url.href, []);
  documents.get(url.href).push({ link, anchor });
}
const queue = [...documents.entries()];
const results = [];
async function worker() {
  while (queue.length) {
    const [url, entries] = queue.shift();
    try {
      const { stdout } = await fetchDocument(
        'curl',
        [
          '--proto',
          '=https',
          '--proto-redir',
          '=https',
          '--location',
          '--fail',
          '--silent',
          '--show-error',
          '--max-time',
          '25',
          '--max-redirs',
          '6',
          '--retry',
          '1',
          '--user-agent',
          'TutorialHub curriculum reference check',
          '--',
          url,
        ],
        { maxBuffer: 20 * 1024 * 1024 },
      );
      const anchors = new Set(
        [...stdout.matchAll(/\s(?:id|name)\s*=\s*["']([^"']+)["']/gi)].map((m) => m[1]),
      );
      for (const { link, anchor } of entries) {
        const ok = stdout.length > 0 && (!anchor || anchors.has(anchor));
        results.push({
          link,
          ok,
          ...(!ok && { reason: stdout.length ? 'Missing anchor' : 'Empty document' }),
        });
      }
    } catch (err) {
      for (const { link } of entries)
        results.push({ link, ok: false, reason: err.stderr?.trim() || err.message });
    }
  }
}
await Promise.all(Array.from({ length: 4 }, worker));
results.sort((a, b) => a.link.localeCompare(b.link));
const passed = results.filter((row) => row.ok).length;
console.log(
  JSON.stringify({ checkedAt: new Date().toISOString(), passed, total: results.length, results }, null, 2),
);
if (passed !== results.length) process.exitCode = 1;
