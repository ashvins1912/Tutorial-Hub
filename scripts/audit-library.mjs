import { buildLibrary } from '../src/features/library/catalog.ts';
import { subjects, studios, hrefFor } from '../src/features/library/navigation.ts';

const collections = buildLibrary();
const details = process.argv.includes('--details');
const report = {
  scope:
    'Checked-in library content. Counts include overlaps, quizzes, exercises and reference tables. Live records, personal data and studio interactions are excluded.',
  studios: Object.keys(studios).length,
  bundles: new Set(collections.map((c) => c.bundle).filter(Boolean)).size,
  collections: collections.length,
  entries: collections.reduce((sum, c) => sum + c.entries.length, 0),
  subjects: Object.entries(subjects).map(([subject, [title]]) => {
    const shelves = collections.filter((c) => c.subject === subject);
    const views = Object.entries(studios).filter(([, [key]]) => key === subject);
    return {
      subject,
      title,
      studios: views.length,
      collections: shelves.length,
      entries: shelves.reduce((sum, c) => sum + c.entries.length, 0),
      views: views.map(([view, [, name]]) => ({ name, href: hrefFor({ view }) })),
      contents: details
        ? shelves.map((c) => ({
            id: c.id,
            title: c.title,
            studio: c.view,
            mode: c.mode,
            bundle: c.bundle,
            href: hrefFor({ subject, shelf: c.id }),
            entries: c.entries.map((e) => ({
              title: e.title,
              href: hrefFor({ subject, shelf: c.id, item: e.id }),
            })),
          }))
        : undefined,
    };
  }),
};
console.log(JSON.stringify(report, null, 2));
