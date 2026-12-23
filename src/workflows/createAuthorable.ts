import { authorableNote, type Authorable, type FormErrors } from '../domain/authorable';
import type { NoteDraft } from '../domain/note';
import { err, ok, type Result } from '../domain/result';
import { ensureNotes } from './ensureNotes';
import type { Notes } from './notes';

/** Makes an authorable's note, and a note for each author who has none. */
export class CreateAuthorable {
  /**
   * @param folder where authorable notes go
   * @param authorNote writes the note of an author who has none
   */
  constructor(
    private readonly notes: Pick<Notes, 'exists' | 'resolves' | 'create' | 'open'>,
    private readonly folder: string,
    private readonly authorNote: (name: string) => NoteDraft,
  ) {}

  /**
   * The note that was created and is now showing. A note already at its path
   * is left alone, and reported as a problem with the title.
   */
  async call(authorable: Authorable): Promise<Result<NoteDraft, FormErrors>> {
    const draft = authorableNote(authorable, this.folder);
    if (this.notes.exists(draft.path)) return err({ title: `${draft.path} already exists` });

    await ensureNotes(this.notes, authorable.authors, this.authorNote);
    await this.notes.create(draft);
    await this.notes.open(draft.path);
    return ok(draft);
  }
}
