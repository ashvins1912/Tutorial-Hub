import { useState } from 'react';
import { books } from './books';
import { Primer } from './Primer';

export function BookGuide() {
  const [selected, setSelected] = useState(0);
  const [query, setQuery] = useState('');
  const book = books[selected];
  const pages = book.pages
    .map((text, i) => ({ text, page: i + 1 }))
    .filter((p) => p.text.toLowerCase().includes(query.trim().toLowerCase()));
  return (
    <details>
      <summary>Study guides for the four masterbooks</summary>
      <p>
        These original reading notes follow the PDFs credited to @abhi_techhub. Links count physical pages
        including the cover. The notes summarize the ideas and do not reproduce all diagrams or text.
      </p>
      <div className="flex gap-3 flex-wrap">
        <select
          aria-label="Masterbook"
          className="max-w-full"
          value={selected}
          onChange={(e) => {
            setSelected(+e.target.value);
            setQuery('');
          }}
        >
          {books.map((b, i) => (
            <option key={b.file} value={i}>
              {b.title}
            </option>
          ))}
        </select>
        <input
          type="search"
          aria-label="Search page notes"
          className="flex-1"
          placeholder="Search page notes"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </div>
      <div className="my-3">
        <Primer id={book.primer} />
      </div>
      <p role="status">
        {pages.length} of {book.pages.length} pages
      </p>
      <ol>
        {pages.map(({ text, page }) => (
          <li key={page} className="mb-3">
            <a href={'/assets/aistudio/' + book.file + '#page=' + page} target="_blank" rel="noreferrer">
              PDF page {page}
            </a>{' '}
            · {text}
          </li>
        ))}
      </ol>
    </details>
  );
}
