import { parseIsbn, type Isbn } from './isbn';
import { both, err, ok, type Result } from './result';

/** The two ISBN fields of a form, as typed. */
export interface IsbnFields {
  readonly isbn10: string;
  readonly isbn13: string;
}

/** The ISBNs a note is given. Either may be missing. */
export interface IsbnPair {
  readonly isbn13: string | null;
  readonly isbn10: string | null;
}

export type IsbnFieldErrors = Partial<Record<keyof IsbnFields, string>>;

const NOT_AN_ISBN_10: IsbnFieldErrors = { isbn10: 'Not a valid ISBN-10' };
const NOT_AN_ISBN_13: IsbnFieldErrors = { isbn13: 'Not a valid ISBN-13' };
const NO_ISBN: IsbnPair = { isbn13: null, isbn10: null };

/**
 * A blank field is no ISBN; anything else must be a valid ISBN that many
 * characters long, or `problem` is what is wrong.
 */
function readField(
  typed: string,
  length: number,
  problem: IsbnFieldErrors,
): Result<Isbn | null, IsbnFieldErrors> {
  if (typed.trim() === '') return ok(null);

  const parsed = parseIsbn(typed);
  return parsed.ok && parsed.value.given.length === length ? parsed : err(problem);
}

/** Both forms of an ISBN, for filling in the field that was left blank. */
function formsOf(isbn: Isbn | null): IsbnPair {
  return isbn ? { isbn13: isbn.isbn13, isbn10: isbn.isbn10 } : NO_ISBN;
}

/**
 * What the two fields amount to. A field left blank is filled from the other
 * where it can be: every ISBN-10 has an ISBN-13, and a 978 ISBN-13 has an
 * ISBN-10. Two ISBNs that were both typed are both kept as typed.
 */
export function resolveIsbns(fields: IsbnFields): Result<IsbnPair, IsbnFieldErrors> {
  const typed = both(
    readField(fields.isbn10, 10, NOT_AN_ISBN_10),
    readField(fields.isbn13, 13, NOT_AN_ISBN_13),
  );
  if (!typed.ok) return typed;

  const [typed10, typed13] = typed.value;
  const from10 = formsOf(typed10);
  const from13 = formsOf(typed13);
  return ok({ isbn13: from13.isbn13 ?? from10.isbn13, isbn10: from10.isbn10 ?? from13.isbn10 });
}
