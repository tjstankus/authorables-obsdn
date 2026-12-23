import { SourceError } from '../../src/catalogues/http';
import type { BookDetails, CoverSource, DetailsSource } from '../../src/catalogues/source';

/** Plays both source roles with canned answers. */
export class FakeSource implements CoverSource, DetailsSource {
  asked = 0;

  constructor(
    readonly name: string,
    private readonly answers: { coverUrl?: string; details?: BookDetails } = {},
  ) {}

  coverUrl(): Promise<string | null> {
    return Promise.resolve(this.answers.coverUrl ?? null);
  }

  details(): Promise<BookDetails | null> {
    this.asked += 1;
    return Promise.resolve(this.answers.details ?? null);
  }
}

/** Plays both source roles for a catalogue that cannot be reached. */
export class BrokenSource implements CoverSource, DetailsSource {
  constructor(readonly name: string) {}

  coverUrl(): Promise<string | null> {
    return Promise.reject(new SourceError('timed out'));
  }

  details(): Promise<BookDetails | null> {
    return Promise.reject(new SourceError('timed out'));
  }
}

/** Plays both source roles for a catalogue with a bug in it. */
export class FaultySource implements CoverSource, DetailsSource {
  constructor(readonly name: string) {}

  coverUrl(): Promise<string | null> {
    return Promise.reject(new TypeError('a bug'));
  }

  details(): Promise<BookDetails | null> {
    return Promise.reject(new TypeError('a bug'));
  }
}
