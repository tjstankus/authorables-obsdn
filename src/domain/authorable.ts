import { parseAuthors } from './authors';
import type { AuthorableFormat } from './formats';
import { parseIsbn, type Isbn } from './isbn';
import { resolveIsbns, type IsbnFieldErrors, type IsbnFields } from './isbnFields';
import type { AuthorableKind } from './kinds';
import { safeNoteName, titleCase } from './names';
import { wikilink, type NoteDraft, type ReadProperties } from './note';
import { both, err, ok, type Result } from './result';

/** The `kind` property of an authorable note. */
const AUTHORABLE = 'authorable';

/** The New authorable form, as typed. Only the title is required. */
export interface AuthorableForm extends IsbnFields {
  readonly title: string;
  readonly subtitle: string;
  /** Comma-separated names. */
  readonly authors: string;
  readonly kind: AuthorableKind | '';
  readonly format: AuthorableFormat | '';
}

export const EMPTY_FORM: AuthorableForm = {
  title: '',
  subtitle: '',
  authors: '',
  kind: '',
  format: '',
  isbn10: '',
  isbn13: '',
};

/** A work someone wrote, as a note is made of it. */
export interface Authorable {
  readonly title: string;
  readonly subtitle: string | null;
  /** Each safe to use as a note name. */
  readonly authors: readonly string[];
  readonly kind: AuthorableKind | null;
  readonly format: AuthorableFormat | null;
  readonly isbn13: string | null;
  readonly isbn10: string | null;
}

/** What is wrong with a form, by field. */
export type FormErrors = IsbnFieldErrors & { readonly title?: string };

function readTitle(typed: string): Result<string, { readonly title?: string }> {
  const title = titleCase(typed);
  if (title === '') return err({ title: 'A title is required' });
  if (safeNoteName(title) === '') return err({ title: 'The title has nothing a note can be named' });
  return ok(title);
}

/** The authorable a form describes, or what has to be fixed first. */
export function authorableFrom(form: AuthorableForm): Result<Authorable, FormErrors> {
  const read = both(readTitle(form.title), resolveIsbns(form));
  if (!read.ok) return read;

  const [title, isbns] = read.value;
  return ok({
    title,
    subtitle: form.subtitle.trim() || null,
    authors: parseAuthors(form.authors),
    kind: form.kind || null,
    format: form.format || null,
    ...isbns,
  });
}

/**
 * The note an authorable starts out with, in `folder`. Every property is
 * there from the start, blank when there is nothing to say yet, so all
 * authorables carry the same set in the same order.
 */
export function authorableNote(authorable: Authorable, folder: string): NoteDraft {
  return {
    path: `${folder}/${safeNoteName(authorable.title)}.md`,
    properties: {
      kind: AUTHORABLE,
      authorable_kind: authorable.kind,
      authorable_format: authorable.format,
      authors: authorable.authors.length > 0 ? authorable.authors.map(wikilink) : null,
      tags: null,
      title: authorable.title,
      subtitle: authorable.subtitle,
      isbn_13: authorable.isbn13,
      isbn_10: authorable.isbn10,
      cover: null,
      started_on: null,
      finished_on: null,
    },
    body: `\n# ${authorable.title}\n`,
  };
}

/** Whether a note's properties say it is an authorable. */
export function isAuthorable(properties: ReadProperties): boolean {
  return properties.kind === AUTHORABLE;
}

/** What it takes to fetch a cover: which book, and what to name the file after. */
export interface CoverRequest {
  readonly isbn: Isbn;
  readonly title: string | null;
}

/** A property that should be text. A number is one that was left unquoted. */
function text(value: unknown): string {
  return typeof value === 'string' || typeof value === 'number' ? String(value) : '';
}

/**
 * The cover request a note's properties allow: an authorable with a valid
 * ISBN, the 13 before the 10. Anything else has no cover to fetch.
 */
export function coverRequest(properties: ReadProperties): CoverRequest | null {
  if (!isAuthorable(properties)) return null;

  const isbn = [properties.isbn_13, properties.isbn_10]
    .map((value) => parseIsbn(text(value)))
    .find((parsed) => parsed.ok);
  return isbn?.ok ? { isbn: isbn.value, title: text(properties.title) || null } : null;
}
