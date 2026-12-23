// @vitest-environment jsdom
// Asks the real catalogues about one well-known book, to confirm they still
// answer the way the unit tests assume. Run with `npm run test:live`.
import { describe, expect, it } from 'vitest';
import { bookLookup, coverFinder } from '../../src/catalogues/catalogue';
import type { DetailsSource } from '../../src/catalogues/source';
import { AppleBooks } from '../../src/catalogues/sources/appleBooks';
import { GoogleBooks } from '../../src/catalogues/sources/googleBooks';
import { OpenLibrary } from '../../src/catalogues/sources/openLibrary';
import { dimensions } from '../../src/domain/image';
import { isbnOf } from '../fakes/isbnOf';
import { fetchHttp } from './fetchHttp';

/** Writing Down the Bones, by Natalie Goldberg. */
const ISBN = isbnOf('9781590307946');

/** Lonesome Dove, whose Google Books scan opens on a page of praise, not a cover. */
const SCANNED_WITHOUT_COVER = isbnOf('9781451606539');

const detailsSources: readonly DetailsSource[] = [
  new OpenLibrary(fetchHttp),
  new AppleBooks(fetchHttp),
  new GoogleBooks(fetchHttp),
];

describe('the real catalogues', () => {
  it('have a cover worth saving, and each one asked says what it offered', async () => {
    const log: string[] = [];

    const best = await coverFinder(fetchHttp, (line) => log.push(line)).best(ISBN);

    console.log(['Covers offered:', ...log.sort()].join('\n  '));
    console.log(`Best: ${best ? `${best.source} ${dimensions(best.image)}` : 'none'}`);
    expect(best?.image.width).toBeGreaterThanOrEqual(300);
  });

  it('do not pass off a scanned inside page as a cover', async () => {
    const log: string[] = [];

    const best = await coverFinder(fetchHttp, (line) => log.push(line)).best(SCANNED_WITHOUT_COVER);

    console.log(['Covers offered:', ...log.sort()].join('\n  '));
    console.log(`Best: ${best ? `${best.source} ${dimensions(best.image)}` : 'none'}`);
    expect(best?.source).not.toBe('Google Books');
    expect(best?.image.width).toBeGreaterThanOrEqual(300);
  });

  it.each(detailsSources)('$name knows the book', async (source) => {
    const details = await source.details(ISBN);

    console.log(`${source.name}: ${JSON.stringify(details)}`);
    expect(details?.title).toMatch(/writing down the bones/i);
    expect(details?.authors.join(' ')).toMatch(/goldberg/i);
  });

  it('answer a lookup between them', async () => {
    const details = await bookLookup(fetchHttp, console.log).details(ISBN);

    expect(details?.title).toMatch(/writing down the bones/i);
  });
});
