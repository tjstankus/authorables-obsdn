import type { Isbn } from '../domain/isbn';
import { SourceError, type Log } from './http';
import type { BookDetails, DetailsSource } from './source';

/** Asks sources what a book is, in order, until one knows it. */
export class BookLookup {
  constructor(
    private readonly sources: readonly DetailsSource[],
    private readonly log: Log,
  ) {}

  /** What the first source that knows the book says, or null when none does. */
  async details(isbn: Isbn): Promise<BookDetails | null> {
    for (const source of this.sources) {
      const details = await this.detailsFrom(source, isbn);
      if (details) return details;
    }
    return null;
  }

  private async detailsFrom(source: DetailsSource, isbn: Isbn): Promise<BookDetails | null> {
    try {
      return await source.details(isbn);
    } catch (error) {
      if (!(error instanceof SourceError)) throw error;
      this.log(`${source.name}: lookup failed (${error.message})`);
      return null;
    }
  }
}
