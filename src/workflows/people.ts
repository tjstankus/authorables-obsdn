import { personNote } from '../domain/person';
import type { Notes } from './notes';

/**
 * Creates a person note in `folder` for each name without a note. A note that
 * a [[name]] link already leads to, anywhere in the vault, counts as existing.
 * Answers the names whose notes were created.
 */
export async function ensurePersonNotes(
  notes: Pick<Notes, 'resolves' | 'create'>,
  names: readonly string[],
  { folder, kind }: { folder: string; kind: string | null },
): Promise<string[]> {
  const missing = names.filter((name) => !notes.resolves(name));
  for (const name of missing) {
    await notes.create(personNote({ name, kind }, folder));
  }
  return missing;
}
