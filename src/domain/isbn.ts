import { err, ok, type Result } from './result';

/** A validated ISBN: the form it was given in, and both standard forms. */
export interface Isbn {
  /** As given, without separators: ten or thirteen characters. */
  readonly given: string;
  readonly isbn13: string;
  /** null when there is no ten-digit form (979-prefixed ISBN-13s). */
  readonly isbn10: string | null;
}

const SEPARATORS = /[\s-]/g;
/** Only "Bookland" 978 ISBN-13s have a ten-digit equivalent. */
const BOOKLAND = '978';
const CHECK_CHARACTERS = '0123456789X';

/** One of the two forms an ISBN comes in. */
interface Form {
  valid(digits: string): boolean;
  toIsbn13(digits: string): string;
}

/** Nine digits and their mod-11 check character. */
function completeTen(nine: string): string {
  const weighted = Array.from(nine, Number).reduce((sum, digit, index) => sum + digit * (10 - index), 0);
  return nine + CHECK_CHARACTERS.charAt((11 - (weighted % 11)) % 11);
}

/** Twelve digits and their mod-10 check digit. */
function completeThirteen(twelve: string): string {
  const weighted = Array.from(twelve, Number).reduce(
    (sum, digit, index) => sum + digit * (index % 2 === 0 ? 1 : 3),
    0,
  );
  return twelve + String((10 - (weighted % 10)) % 10);
}

const ten: Form = {
  valid: (digits) => /^\d{9}[\dX]$/.test(digits) && digits === completeTen(digits.slice(0, 9)),
  toIsbn13: (digits) => completeThirteen(BOOKLAND + digits.slice(0, 9)),
};

const thirteen: Form = {
  valid: (digits) => /^\d{13}$/.test(digits) && digits === completeThirteen(digits.slice(0, 12)),
  toIsbn13: (digits) => digits,
};

const FORMS: readonly Form[] = [ten, thirteen];

function isbn10Of(isbn13: string): string | null {
  return isbn13.startsWith(BOOKLAND) ? completeTen(isbn13.slice(3, 12)) : null;
}

/**
 * Reads an ISBN-10 or ISBN-13, ignoring hyphens and spaces. The error says
 * what was given.
 */
export function parseIsbn(text: string): Result<Isbn, string> {
  const digits = text.replace(SEPARATORS, '').toUpperCase();
  const form = FORMS.find((candidate) => candidate.valid(digits));
  if (!form) return err(`${JSON.stringify(text)} is not a valid ISBN-10 or ISBN-13`);

  const isbn13 = form.toIsbn13(digits);
  return ok({ given: digits, isbn13, isbn10: isbn10Of(isbn13) });
}
