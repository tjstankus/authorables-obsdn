import { isAuthorable } from '../domain/authorable';
import { withDay, type ReadingField } from '../domain/readings';
import type { Action, NoteAtHand, Notes, Notify } from './notes';

/** What to say once a day has been added to each field. */
const MARKED: Readonly<Record<ReadingField, string>> = {
  started_on: 'Started reading on',
  finished_on: 'Finished reading on',
};

/** Records the day a reading of an authorable started or finished. */
export class MarkReading {
  constructor(
    private readonly notes: Pick<Notes, 'update'>,
    /** Today, as "YYYY-MM-DD". */
    private readonly today: () => string,
    private readonly notify: Notify,
  ) {}

  /** The marking, ready to run, for an authorable. Null for any other note. */
  for(note: NoteAtHand, field: ReadingField): Action | null {
    return isAuthorable(note.properties) ? () => this.mark(note.path, field) : null;
  }

  private async mark(path: string, field: ReadingField): Promise<void> {
    const day = this.today();
    await this.notes.update(path, (current) => ({ [field]: withDay(current[field], day) }));
    this.notify(`${MARKED[field]} ${day}`);
  }
}
