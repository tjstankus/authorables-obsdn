import { splitName } from './authors';
import type { NoteDraft } from './note';
import { personNote, WORKS_BY_AUTHOR } from './person';
import type { AuthorNoteStyle } from './settings';

/** Writes the note an author starts out with, in `folder`. `name` is safe to use as a note name. */
export type AuthorNote = (name: string, folder: string) => NoteDraft;

/** An author as a kind of note of their own, for a vault where people are only ever authors. */
function authorOnly(name: string, folder: string): NoteDraft {
  const { firstName, lastName } = splitName(name);
  return {
    path: `${folder}/${name}.md`,
    properties: {
      kind: 'author',
      first_name: firstName || null,
      last_name: lastName || null,
    },
    body: `\n# ${name}\n\n${WORKS_BY_AUTHOR}\n`,
  };
}

/**
 * How to write an author's note, for each style a vault can choose. Look the
 * style up once and pass the function on: nothing else should ask which
 * style is in force.
 */
export const AUTHOR_NOTES: Readonly<Record<AuthorNoteStyle, AuthorNote>> = {
  /** A person who is, among whatever else, an author. */
  person: (name, folder) => personNote({ name, kind: 'author' }, folder),
  author: authorOnly,
};
