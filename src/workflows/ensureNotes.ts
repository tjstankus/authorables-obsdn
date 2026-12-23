import type { NoteDraft } from '../domain/note';
import type { Notes } from './notes';

/**
 * Creates the note `draftFor` writes for each name without a note. A note
 * that a [[name]] link already leads to, anywhere in the vault, counts as
 * existing. Answers the names whose notes were created.
 */
export async function ensureNotes(
  notes: Pick<Notes, 'resolves' | 'create'>,
  names: readonly string[],
  draftFor: (name: string) => NoteDraft,
): Promise<string[]> {
  const missing = names.filter((name) => !notes.resolves(name));
  for (const name of missing) {
    await notes.create(draftFor(name));
  }
  return missing;
}
