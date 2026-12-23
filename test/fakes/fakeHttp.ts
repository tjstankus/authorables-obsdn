import { SourceError, type Http } from '../../src/catalogues/http';

/**
 * Plays the Http role from a table of URL to body. Unknown URLs answer null,
 * just as the real thing does for a 404.
 */
export class FakeHttp implements Http {
  readonly requested: string[] = [];

  constructor(private readonly bodies: Readonly<Record<string, ArrayBuffer>> = {}) {}

  get(url: string): Promise<ArrayBuffer | null> {
    this.requested.push(url);
    return Promise.resolve(this.bodies[url] ?? null);
  }
}

/** Plays the Http role for a machine with no network. */
export const unreachableHttp: Http = {
  get: () => Promise.reject(new SourceError('connection refused')),
};
