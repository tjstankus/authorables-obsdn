import type { Isbn } from '../domain/isbn';
import type { Cover } from './coverSearch';

/** Anything that can find a cover for a book. */
export interface CoverFinder {
  best(isbn: Isbn): Promise<Cover | null>;
}

/**
 * Tries each finder in turn and answers with the first cover found, so a
 * later finder is asked only when every earlier one came back empty. List
 * finders from most to least trusted.
 */
export class CoverFallback implements CoverFinder {
  constructor(private readonly finders: readonly CoverFinder[]) {}

  async best(isbn: Isbn): Promise<Cover | null> {
    for (const finder of this.finders) {
      const cover = await finder.best(isbn);
      if (cover) return cover;
    }
    return null;
  }
}
