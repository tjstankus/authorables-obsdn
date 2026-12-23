import { splitName } from './authors';
import type { NoteDraft } from './note';

/**
 * The properties that mark a note as an author's, in the order they are
 * written. A vault chooses its own, e.g. `kind: author`.
 */
export type AuthorMarks = Readonly<Record<string, string>>;

/** An author as a person who is, among whatever else, an author. */
export const DEFAULT_AUTHOR_MARKS: AuthorMarks = { kind: 'person', person_kind: 'author' };

/** The table of an author's works, embedded from the vault's base file. */
const WORKS_BY_AUTHOR = '![[authorables.base#this_author]]';

type Mark = readonly [key: string, value: string];

/** A key and value that are both text with something in them, trimmed; otherwise null. */
function mark(key: string, value: unknown): Mark | null {
  const text = typeof value === 'string' ? value.trim() : '';
  return key.trim() !== '' && text !== '' ? [key.trim(), text] : null;
}

/** The mark on a line typed as `key: value`, or null when the line is not one. */
function markOn(line: string): Mark | null {
  const colon = line.indexOf(':');
  return colon < 0 ? null : mark(line.slice(0, colon), line.slice(colon + 1));
}

/** Marks as a vault stored them (an object), or as someone typed them (one `key: value` per line). */
function marksIn(stored: unknown): readonly (Mark | null)[] {
  if (typeof stored === 'string') return stored.split('\n').map(markOn);
  if (typeof stored !== 'object' || Array.isArray(stored)) return [];
  return Object.entries({ ...stored }).map(([key, value]) => mark(key, value));
}

/**
 * A vault's author marks, from what it stored or what someone typed. What
 * cannot be read as a property is left out; the defaults when that leaves
 * nothing.
 */
export function readAuthorMarks(stored: unknown): AuthorMarks {
  const marks = marksIn(stored).filter((entry) => entry !== null);
  return marks.length > 0 ? Object.fromEntries(marks) : DEFAULT_AUTHOR_MARKS;
}

/** The marks as the text someone edits: one `key: value` per line. */
export function authorMarksAsText(marks: AuthorMarks): string {
  return Object.entries(marks)
    .map(([key, value]) => `${key}: ${value}`)
    .join('\n');
}

/** What is wrong with marks as typed, or null when every line that is not blank is a property. */
export function authorMarksProblem(typed: string): string | null {
  const stray = typed
    .split('\n')
    .map((line) => line.trim())
    .find((line) => line !== '' && markOn(line) === null);
  return stray === undefined ? null : `"${stray}" is not a property: write it as key: value`;
}

/**
 * The note an author starts out with, in `folder`: the vault's marks, then
 * the author's names, a heading and the table of their works. `name` is safe
 * to use as a note name.
 */
export function authorNote(name: string, folder: string, marks: AuthorMarks): NoteDraft {
  const { firstName, lastName } = splitName(name);
  return {
    path: `${folder}/${name}.md`,
    properties: { ...marks, first_name: firstName || null, last_name: lastName || null },
    body: `\n# ${name}\n\n${WORKS_BY_AUTHOR}\n`,
  };
}
