import type { Isbn } from '../../domain/isbn';
import { SourceError, type Http } from '../http';
import type { BookDetails, CoverSource, DetailsSource } from '../source';

const ATOM = 'http://www.w3.org/2005/Atom';
const DUBLIN_CORE = 'http://purl.org/dc/terms';

/** The text of each Dublin Core element of that name in the entry, in order. */
function terms(entry: Element, name: string): string[] {
  return [...entry.getElementsByTagNameNS(DUBLIN_CORE, name)]
    .map((element) => element.textContent.trim())
    .filter(Boolean);
}

/** The feed as a document; a body that is not XML is a SourceError. */
function readFeed(body: ArrayBuffer): Document {
  const feed = new DOMParser().parseFromString(new TextDecoder().decode(body), 'application/xml');
  if (feed.getElementsByTagName('parsererror').length > 0) {
    throw new SourceError('answered with unreadable XML');
  }
  return feed;
}

/**
 * Google Books. The keyless endpoints are used because the JSON API refuses
 * anonymous requests once its shared daily quota is spent.
 */
export class GoogleBooks implements CoverSource, DetailsSource {
  readonly name = 'Google Books';

  constructor(private readonly http: Http) {}

  /** zoom=0 is the largest scan Google holds. */
  coverUrl(isbn: Isbn): Promise<string | null> {
    return Promise.resolve(
      `https://books.google.com/books/content?vid=ISBN${isbn.isbn13}&printsec=frontcover&img=1&zoom=0`,
    );
  }

  /** The first volume's first title is its title; a second is its subtitle. */
  async details(isbn: Isbn): Promise<BookDetails | null> {
    const body = await this.http.get(`https://www.google.com/books/feeds/volumes?q=isbn:${isbn.isbn13}`);
    const entry = body && readFeed(body).getElementsByTagNameNS(ATOM, 'entry')[0];
    const [title, subtitle] = entry ? terms(entry, 'title') : [];
    if (!entry || title === undefined) return null;

    return { title, subtitle: subtitle ?? null, authors: terms(entry, 'creator') };
  }
}
