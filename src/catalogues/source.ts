import type { Isbn } from '../domain/isbn';

/**
 * A source is one catalogue that can be asked about an ISBN. Every cover
 * source answers `name` and `coverUrl`: the address of the largest cover it
 * might have, or null when it cannot have one.
 */
export interface CoverSource {
  readonly name: string;
  coverUrl(isbn: Isbn): Promise<string | null>;
}

/** What a catalogue says a book is. */
export interface BookDetails {
  readonly title: string;
  readonly subtitle: string | null;
  readonly authors: readonly string[];
}

/** A source that knows what a book is called and who wrote it. */
export interface DetailsSource {
  readonly name: string;
  /** null when the catalogue does not know the book. */
  details(isbn: Isbn): Promise<BookDetails | null>;
}
