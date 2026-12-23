import { splitName } from './authors';
import type { NoteDraft } from './note';

/** The table of an author's works, embedded from the vault's base file. */
export const WORKS_BY_AUTHOR = '![[authorables.base#this_author]]';

/**
 * The sections under the heading for each kind of person (the `person_kind`
 * property). A kind with no entry gets no sections.
 */
const KIND_SECTIONS: Readonly<Record<string, readonly string[]>> = {
  author: [WORKS_BY_AUTHOR],
};

export interface Person {
  /** Safe to use as a note name. */
  readonly name: string;
  /** The `person_kind`, e.g. "author", or null for a person of no particular kind. */
  readonly kind: string | null;
}

/** The note a person starts out with, in `folder`. */
export function personNote({ name, kind }: Person, folder: string): NoteDraft {
  const { firstName, lastName } = splitName(name);
  const sections = (kind === null ? undefined : KIND_SECTIONS[kind]) ?? [];
  return {
    path: `${folder}/${name}.md`,
    properties: {
      kind: 'person',
      person_kind: kind,
      first_name: firstName || null,
      last_name: lastName || null,
    },
    body: `\n# ${name}\n` + sections.map((section) => `\n${section}\n`).join(''),
  };
}
