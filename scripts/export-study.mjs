import { pythonDownload } from '../src/features/start/predictions.ts';
// Generate a script-free workbook directly from the checked-in lesson and practice data.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { lessons, studyPaths } from '../src/features/start/lessons.ts';
import { checkout } from '../src/features/start/checkout.ts';
import { books } from '../src/features/start/books.ts';
import { activities } from '../src/features/start/studioActivities.ts';
import { dsaGuides, aiGuides, studioPrimers } from '../src/features/start/guides.ts';
import { workshops } from '../src/features/start/workshops.ts';
import { exercises } from '../src/features/start/patterns.ts';
import { translations } from '../src/features/start/patternLanguages.ts';
import { DSA28_PATTERNS } from '../src/data/dsa28Patterns.ts';
import { readChecks } from '../server/data/startChecks.ts';
import { MASTER_INTERVIEW_PROBLEM_ADDITIONS as questions } from '../shared/masterInterviewInventory.ts';
import { interviewHints } from '../shared/interviewHints.ts';

const read = (name) => JSON.parse(readFileSync('src/features/start/' + name + '.json', 'utf8'));
const { programs, aliases } = read('interviewPrograms');
const traces = read('interviewTraces');
const sections = {
  paths: 'Choose a goal',
  course: 'Lessons',
  project: 'Checkout',
  studios: 'First exercises',
  reading: 'DSA and AI',
  patterns: 'Patterns',
  hints: 'Interview practice',
  pages: 'PDF notes',
};
const titles = new Map(lessons.map((l) => [l.id, l.title]));
const escape = (text) =>
  String(text)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
const link = (id, title) => '<a href="#' + escape(id) + '">' + escape(title) + '</a>';
const lessonLink = (id) => link(id, titles.get(id));
const panel = (title, html) => '<details><summary>' + escape(title) + '</summary>' + html + '</details>';
const code = (text) => '<pre>' + escape(text) + '</pre>';
const list = (items) => '<ol>' + items.map((html) => '<li>' + html + '</li>').join('') + '</ol>';
const p = (text) => '<p>' + escape(text) + '</p>';
const source = (r) => {
  if (new URL(r.url).protocol !== 'https:') throw Error('Invalid source ' + r.title);
  return '<p><a href="' + escape(r.url) + '">' + escape(r.title) + '</a> · ' + escape(r.guide) + '</p>';
};
const content = [];
const add = (html) => content.push(html);
const heading = (id) => add('<h2 id="' + id + '">' + sections[id] + '</h2>');
const end = (id) =>
  add('<footer>' + link(id, 'Back to section') + ' · ' + link('top', 'Contents') + '</footer></article>');
add(`<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Tutorial Hub · Beginner workbook</title>
<style>
*{box-sizing:border-box}body{margin:0;color:#182e40;background:#f4f6f7;font:17px/1.6 system-ui,sans-serif;overflow-wrap:anywhere}
header{background:#0c3545;color:white;padding:3rem max(6%,calc(50% - 420px))}
header p{max-width:40em;color:#d2ede5}
main{max-width:900px;margin:auto;padding:0 1rem 4rem}
h1,h2,h3{line-height:1.18;letter-spacing:-.03em}h1{font-size:clamp(2.5rem,6vw,4.4rem);margin:1rem 0}h2{font-size:2rem;margin:2.5rem 0 1rem}
a,summary{color:#05655a;text-underline-offset:3px}summary{font-weight:600;cursor:pointer}
nav{background:white;display:flex;flex-wrap:wrap;gap:.2rem 1rem;border-bottom:1px solid #cad6d9;justify-content:center;padding:.75rem}nav a{font-size:.9rem;font-weight:650}
article{border:1px solid #d9e4e5;background:white;padding:clamp(1rem,4vw,2rem);margin:1.3rem auto;border-radius:1rem}
article h2{margin-top:.5rem}small{font-weight:700;letter-spacing:.09em;text-transform:uppercase}
li{margin:.45rem 0}pre,code{font-size:.92em;white-space:pre-wrap;overflow-wrap:anywhere}pre{background:#112b3d;color:white;padding:1rem;border-radius:.5rem}
details{padding:.65rem 0;border-top:1px solid #d9e4e5}aside{border-left:4px solid #15867b;padding:1rem;background:#eef8f6}footer{text-align:right}
@media print{body{background:white;font-size:11pt}header,header p,pre{color:black;background:white}article{break-before:page;border:0}nav,footer{display:none}}
</style><body><header id="top"><small>Tutorial Hub &nbsp; / &nbsp; Guided study</small><h1>Beginner workbook</h1><p>Start with how a computer runs a program. Choose a goal, work through a small example and check your prediction before moving on.</p><p>Offline reading edition · 24 lessons · 6 paths · 84 example programs in Pattern Forge</p></header>`);
add(
  '<nav>' +
    Object.entries(sections)
      .map(([id, title]) => link(id, title))
      .join('') +
    '</nav><main>',
);
add(
  p(
    'Use this book offline for reading and practice. Open the app for interactive labs, graded feedback and saved progress. Web references require internet access.',
  ),
);
heading('paths');
for (const path of studyPaths) {
  add(
    panel(
      path.title,
      p(path.task) +
        list(path.steps.map((l) => lessonLink(l.id))) +
        panel('Check your project', p(path.check)),
    ),
  );
}
heading('course');
add(list(lessons.map((l) => lessonLink(l.id))));
for (const [index, l] of lessons.entries()) {
  add(
    '<article id="' +
      escape(l.id) +
      '"><small>Lesson ' +
      (index + 1) +
      ' / ' +
      lessons.length +
      ' · ' +
      escape(l.language) +
      '</small><h2>' +
      escape(l.title) +
      '</h2>' +
      p(l.goal),
  );
  if (l.requires.length) add('<p>Review first · ' + l.requires.map(lessonLink).join(' · ') + '</p>');
  add('<aside><b>' + escape(l.definition.term) + '</b><br>' + escape(l.definition.meaning) + '</aside>');
  add(p(l.why) + p(l.desi) + p(l.example));
  add('<h3>Predict the result</h3>' + p(l.prediction) + code(l.frames.map((f) => f[0]).join('\n')));
  add(
    panel(
      'Explain each line and show the result',
      list(l.frames.map(([line, note]) => code(line) + p(note))) + code(l.result),
    ),
  );
  for (const [title, text] of [
    ['How it works', l.deeper],
    ['Mistake and fix', l.debug],
    ['Try it', l.practice],
    ['Apply it elsewhere', l.transfer],
  ])
    add('<h3>' + title + '</h3>' + p(text));
  add('<h3>Quick checks</h3>');
  for (const q of readChecks(l.id)) add(p(q.prompt) + list(q.options.map(escape)));
  add(source(l.reading));
  end('course');
}
heading('project');
add(
  '<article><h3>Build a checkout with Python and SQL</h3>' +
    p(
      'Charge 10 for delivery below 100. Store each order once, even if a customer retries. Try a free sample, an unknown product and a changed basket under a reused key. The example uses a single-user in-memory database.',
    ) +
    panel(
      'Compare with the Python 3.12 reference',
      code(checkout) + p('Expect totals of 90 twice and one order stored.'),
    ),
);
end('project');
heading('studios');
for (const [id, [title, concept, exercise, answer, change, name, url, guide]] of Object.entries(activities)) {
  add(
    '<article><small>' +
      escape(id.replaceAll('-', ' ')) +
      '</small><h3>' +
      escape(title) +
      '</h3>' +
      lessonLink(studioPrimers[id]),
  );
  add(
    p(concept) +
      p(exercise) +
      panel('Compare your reasoning', p(answer) + p(change)) +
      source({ title: name, url, guide }),
  );
  end('studios');
}
heading('reading');
for (const [title, guides] of [
  ['Algorithms and data structures', dsaGuides],
  ['AI engineering', aiGuides],
]) {
  add('<article><h3>' + title + '</h3>');
  for (const g of Object.values(guides)) add(panel(g.title, lessonLink(g.primer) + p(g.example) + source(g)));
  end('reading');
}
heading('patterns');
add(
  p(
    'Save the examples as example.py, Main.java or example.js. Run with Python 3.12, JDK 21 or Node 22. The checks cover the illustrated inputs.',
  ),
);
for (const { id, title, problems } of DSA28_PATTERNS) {
  const w = workshops[id],
    x = exercises[id],
    other = translations[id];
  add('<article><h3>' + escape(title) + '</h3>' + w.concepts.map(p).join('') + p(x.prompt));
  for (const [i, steps] of [x.trace, ...w.traces].entries())
    add(panel('Walkthrough ' + (i + 1), list(steps.map(escape))));
  add(panel('Compare approaches', w.comparisons.map(p).join('')));
  for (const [language, program, output] of [
    ['Python', x.code, x.output],
    ['Java', other.java, other.display ?? x.output],
    ['JavaScript', other.javascript, other.display ?? x.output],
  ])
    add(panel(language, code(program) + 'Expected output' + code(output)));
  add(p(x.mistake));
  for (const [q, a] of [...w.edges, w.debug, w.mixed, [x.transfer, w.reflection]]) add(panel(q, p(a)));
  add(source(dsaGuides[w.reading]));
  add(
    panel(
      'Related coding problems',
      problems.map((q) => source({ title: q.title, guide: q.keyIdea, url: q.url })).join(''),
    ),
  );
  end('patterns');
}
heading('hints');
add(
  p(
    'These practice versions use Python 3.12. Check original problems for their official constraints. Traces show selected local values before each instruction for up to 24 steps of the first call. A hint may use a different approach.',
  ),
);
for (const topic of new Set(questions.map((q) => q.topic))) {
  add('<article><h3>' + escape(topic) + '</h3>');
  for (const q of questions.filter((q) => q.topic === topic)) {
    const key = aliases[q.slug] ?? q.slug;
    const x = programs[key];
    const script = pythonDownload(x);
    const replay = traces[key].map(
      ([line, fn, values]) =>
        'Line ' +
        line +
        ' · ' +
        escape(fn) +
        code(x.lines[line - 1].trim()) +
        (values ? 'Before this line' + code(values) : ''),
    );
    add(
      panel(
        q.title,
        p(x.prompt) +
          code(x.cases.map(([call]) => call).join('\n')) +
          panel('Reveal a hint', p(interviewHints[q.slug])) +
          panel(
            'Check your predictions',
            code(x.cases.map(([call, result]) => call + ' → ' + result).join('\n')),
          ) +
          panel('Python solution', code(script) + p('Time cost · ' + x.cost)) +
          panel('Replay the first example', list(replay)),
      ),
    );
  }
  end('hints');
}
heading('pages');
add(
  p(
    'Original notes for the four masterbooks credited to @abhi_techhub. Numbers count physical pages including covers.',
  ),
);
for (const book of books) {
  add(
    '<article><h3>' + escape(book.title) + '</h3>' + lessonLink(book.primer) + list(book.pages.map(escape)),
  );
  end('pages');
}
add('</main></body></html>');
mkdirSync('build', { recursive: true });
writeFileSync('build/Tutorial-Hub-workbook.html', content.join('\n'));
console.log('Created build/Tutorial-Hub-workbook.html');
