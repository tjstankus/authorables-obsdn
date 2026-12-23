import type { Isbn } from '../../domain/isbn';
import type { Http } from '../http';
import { list, object, readJson, text, type Json } from '../json';
import type { BookDetails, CoverSource, DetailsSource } from '../source';

const RENDERED_SIZE = /\d+x\d+bb\.jpg$/;
/** Asking for more than exists gets the original. */
const LARGEST_SIZE = '10000x10000bb.jpg';
/** Apple writes several authors as "One, Two & Three". */
const BETWEEN_AUTHORS = /\s*,\s*|\s+&\s+/;

/**
 * The Apple Books catalogue, via the iTunes lookup API. Artwork addresses end
 * in the size to render.
 */
export class AppleBooks implements CoverSource, DetailsSource {
  readonly name = 'Apple Books';

  constructor(private readonly http: Http) {}

  async coverUrl(isbn: Isbn): Promise<string | null> {
    const artwork = text((await this.book(isbn)).artworkUrl100);
    return artwork?.replace(RENDERED_SIZE, LARGEST_SIZE) ?? null;
  }

  async details(isbn: Isbn): Promise<BookDetails | null> {
    const book = await this.book(isbn);
    const title = text(book.trackName);
    if (title === null) return null;

    const authors = (text(book.artistName) ?? '').split(BETWEEN_AUTHORS).filter(Boolean);
    return { title, subtitle: null, authors };
  }

  /** The first listing for the ISBN, or an empty object when Apple has none. */
  private async book(isbn: Isbn): Promise<Json> {
    const url = `https://itunes.apple.com/lookup?isbn=${isbn.isbn13}`;
    return object(list(readJson(await this.http.get(url)).results)[0]);
  }
}
