import { authorableNote, type Authorable, type FormErrors } from '../domain/authorable';
import type { NoteDraft } from '../domain/note';
import { err, ok, type Result } from '../domain/result';
import type { Notes } from './notes';
import { ensurePersonNotes } from './people';

/** What kind of person an author's note says they are. */
const AUTHOR = 'author';

/** Makes an authorable's note, and a note for each author who has none. */
export class CreateAuthorable {
  constructor(
    private readonly notes: Pick<Notes, 'exists' | 'resolves' | 'create' | 'open'>,
    private readonly folders: { readonly authorables: string; readonly people: string },
  ) {}

  /**
   * The note that was created and is now showing. A note already at its path
   * is left alone, and reported as a problem with the title.
   */
  async call(authorable: Authorable): Promise<Result<NoteDraft, FormErrors>> {
    const draft = authorableNote(authorable, this.folders.authorables);
    if (this.notes.exists(draft.path)) return err({ title: `${draft.path} already exists` });

    await ensurePersonNotes(this.notes, authorable.authors, {
      folder: this.folders.people,
      kind: AUTHOR,
    });
    await this.notes.create(draft);
    await this.notes.open(draft.path);
    return ok(draft);
  }
}
