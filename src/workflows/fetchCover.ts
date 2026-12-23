import type { Cover } from '../catalogues/coverSearch';
import { coverRequest, type CoverRequest } from '../domain/authorable';
import { coverFilename } from '../domain/coverFilename';
import { dimensions } from '../domain/image';
import type { Isbn } from '../domain/isbn';
import { wikilink } from '../domain/note';
import type { Action, NoteAtHand, Notes, Notify } from './notes';

/** Finds the best cover for a book. */
export interface Covers {
  best(isbn: Isbn): Promise<Cover | null>;
}

/**
 * Fetches the best cover for an authorable, saves it among the attachments
 * and links it from the note's `cover` property.
 */
export class FetchCover {
  constructor(
    private readonly covers: Covers,
    private readonly notes: Pick<Notes, 'writeBinary' | 'update'>,
    private readonly folder: string,
    private readonly notify: Notify,
  ) {}

  /**
   * The fetch, ready to run, for a note that can have a cover: an authorable
   * with a valid ISBN. Null for any other note. Running it never rejects;
   * what happened is told through `notify`.
   */
  for(note: NoteAtHand): Action | null {
    const request = coverRequest(note.properties);
    return request && (() => this.fetch(note.path, request));
  }

  private async fetch(path: string, request: CoverRequest): Promise<void> {
    this.notify(`Looking for a cover for ISBN ${request.isbn.given}`);
    try {
      this.notify(await this.save(path, request));
    } catch (error) {
      this.notify(`The cover could not be saved: ${String(error)}`);
    }
  }

  /** Saves the cover and answers what to say about it. */
  private async save(path: string, { isbn, title }: CoverRequest): Promise<string> {
    const cover = await this.covers.best(isbn);
    if (!cover) return `No cover found for ISBN ${isbn.given}`;

    const file = coverFilename(title, isbn.given, cover.image.extension);
    await this.notes.writeBinary(`${this.folder}/${file}`, cover.image.bytes);
    await this.notes.update(path, () => ({ cover: wikilink(file) }));
    return `Saved the ${dimensions(cover.image)} cover from ${cover.source}`;
  }
}
