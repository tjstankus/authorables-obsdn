/**
 * A catalogue could not be consulted: the network failed or it answered with
 * something unreadable. Searches treat this as "skip this source".
 */
export class SourceError extends Error {
  override readonly name = 'SourceError';
}

/**
 * The network boundary. Everything here depends only on `get`, which answers
 * the body of a successful response, or null for any other status. It rejects
 * with a SourceError when the server cannot be reached.
 */
export interface Http {
  get(url: string): Promise<ArrayBuffer | null>;
}

/** Where a search says what each source offered. */
export type Log = (line: string) => void;
