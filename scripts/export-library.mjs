// Static reading companion. Use the app for simulations, scoring and progress.
import './export-study.mjs';
import { copyFileSync, mkdirSync, writeFileSync } from 'node:fs';
import { createElement as h } from 'react';
import { renderToStaticMarkup as html } from 'react-dom/server';
import { buildLibrary } from '../src/features/library/catalog.ts';
import { subjects } from '../src/features/library/navigation.ts';
import { Detail } from '../src/features/library/Reader.tsx';
import { books } from '../src/features/start/books.ts';

const directory = 'build/library/';
mkdirSync(directory, { recursive: true });
copyFileSync('build/Tutorial-Hub-workbook.html', directory + 'workbook.html');
for (const book of books) copyFileSync('public/assets/aistudio/' + book.file, directory + book.file);
const collections = buildLibrary();
const link = (href, label) => h('a', { href }, label);
const index = 'index.html';
const workbook = link('workbook.html', 'Beginner workbook and practice solutions');
function page(filename, title, ...children) {
  const markup = html(
    h(
      'html',
      { lang: 'en' },
      h(
        'head',
        null,
        h('meta', { charSet: 'utf-8' }),
        h('meta', { name: 'viewport', content: 'width=device-width, initial-scale=1' }),
        h('title', null, title),
        h(
          'style',
          null,
          `
     body{max-width:56rem;padding:1rem;margin:auto;color:#1c3544;font:1rem/1.6 system-ui;overflow-wrap:anywhere}
     a,summary{color:#08675d}summary{cursor:pointer;font-weight:bold}
     nav{padding:1em 0;border-bottom:1px solid #adcac7}article{padding:1rem 0;border-top:2px solid #adcac7}
     dt{font-weight:bold;color:#355d70;margin-top:.75rem}dd{margin:0 0 .5rem 1rem}
     pre{overflow:auto;padding:1rem;background:#edf5f6}span{white-space:pre-line}li{margin:.34em 0}
     h1,h2{line-height:1.25} @media print{article{break-before:page}pre{white-space:pre-wrap}}
    `,
        ),
      ),
      h(
        'body',
        { id: 'top' },
        h('nav', null, link(index, 'Tutorial Hub · Library'), ' / ', workbook),
        h('main', null, h('h1', null, title), ...children),
      ),
    ),
  );
  writeFileSync(directory + filename, '<!doctype html>' + markup);
}
const contents = [];
for (const [key, [name, description]] of Object.entries(subjects)) {
  const group = collections.filter((c) => c.subject === key);
  contents.push(
    h('h2', null, name),
    h('p', null, description),
    h(
      'ul',
      null,
      ...group.map((c) => h('li', null, link(c.id + '.html', c.title + ' (' + c.entries.length + ')'))),
    ),
  );
  for (const c of group) {
    if (!/^[A-Za-z0-9.-]+$/.test(c.id)) throw new Error(c.id);
    page(
      c.id + '.html',
      c.title,
      c.id === 'interviews'
        ? link('workbook.html#hints', 'Go to interview hints, worked Python programs and test cases')
        : null,
      h('ol', null, ...c.entries.map((e, i) => h('li', null, link('#item' + i, e.title)))),
      ...c.entries.map((e, i) =>
        h(
          'article',
          { id: 'item' + i },
          h('h2', null, e.title),
          c.id === 'masterbooks' ? link(e.data.file, 'Open original PDF by @abhi_techhub') : null,
          h(Detail, { value: e.data, field: 'material' }),
          link('#top', 'Back to collection'),
        ),
      ),
    );
  }
}
page(
  index,
  'Learning library',
  h(
    'p',
    null,
    'Start with the beginner workbook if you are new to programming. Choose a collection below and use Find in your browser to locate an entry. Expand answers after making your own prediction.',
  ),
  h(
    'p',
    null,
    'This offline edition includes the local reading material and original PDFs. Open Version 2 in the app for interactive labs, scoring, saved progress and online updates.',
  ),
  ...contents,
);
console.log('Offline library written to ' + directory + index);
