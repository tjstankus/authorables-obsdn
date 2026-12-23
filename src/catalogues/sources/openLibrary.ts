import type { Isbn } from '../../domain/isbn';
import type { Http } from '../http';
import { list, object, readJson, text } from '../json';
import type { BookDetails, CoverSource, DetailsSource } from '../source';

/** The Internet Archive's Open Library. */
export class OpenLibrary implements CoverSource, DetailsSource {
  readonly name = 'Open Library';

  constructor(private readonly http: Http) {}

  /**
   * No size suffix means the original upload; default=false turns the blank
   * stand-in image into a 404.
   */
  coverUrl(isbn: Isbn): Promise<string | null> {
    return Promise.resolve(`https://covers.openlibrary.org/b/isbn/${isbn.isbn13}.jpg?default=false`);
  }

  async details(isbn: Isbn): Promise<BookDetails | null> {
    const key = `ISBN:${isbn.isbn13}`;
    const url = `https://openlibrary.org/api/books?bibkeys=${key}&format=json&jscmd=data`;
    const book = object(readJson(await this.http.get(url))[key]);
    const title = text(book.title);
    if (title === null) return null;

    const authors = list(book.authors).flatMap((author) => text(object(author).name) ?? []);
    return { title, subtitle: text(book.subtitle), authors };
  }
}
