import { BookLookup } from './bookLookup';
import { CoverFallback, type CoverFinder } from './coverFallback';
import { CoverSearch } from './coverSearch';
import type { Http, Log } from './http';
import { Placeholders } from './placeholders';
import type { CoverSource } from './source';
import { amazon } from './sources/amazon';
import { AppleBooks } from './sources/appleBooks';
import { GoogleBooks } from './sources/googleBooks';
import { OpenLibrary } from './sources/openLibrary';
import { penguinRandomHouse } from './sources/penguinRandomHouse';

/**
 * Which catalogues are asked, and in what order. This is the one place that
 * names the concrete sources: to add one, write it in sources/ and list it
 * here.
 */

/**
 * Finds a book's cover: the largest that the cover-art sources offer.
 *
 * Google Books is asked only when none of them has one. It serves the front
 * of a scanned book, which is an inside page when the scan has no cover, and
 * such a page is often larger than any real cover.
 */
export function coverFinder(http: Http, log: Log): CoverFinder {
  const placeholders = new Placeholders();
  const largestFrom = (sources: readonly CoverSource[]): CoverFinder =>
    new CoverSearch(sources, http, placeholders, log);

  return new CoverFallback([
    largestFrom([penguinRandomHouse, new AppleBooks(http), amazon, new OpenLibrary(http)]),
    largestFrom([new GoogleBooks(http)]),
  ]);
}

/** Looks up a book's title, subtitle and authors, from the first source that knows it. */
export function bookLookup(http: Http, log: Log): BookLookup {
  return new BookLookup([new OpenLibrary(http), new AppleBooks(http), new GoogleBooks(http)], log);
}
