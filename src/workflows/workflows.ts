import { AUTHOR_NOTES } from '../domain/authorNote';
import type { Settings } from '../domain/settings';
import { CreateAuthorable } from './createAuthorable';
import { FetchCover, type Covers } from './fetchCover';
import { MarkReading } from './markReading';
import type { Notes, Notify } from './notes';

/** Everything the plugin can do to a vault's notes. */
export interface Workflows {
  readonly createAuthorable: CreateAuthorable;
  readonly fetchCover: FetchCover;
  readonly markReading: MarkReading;
}

/** What the workflows need from outside. */
export interface Ports {
  readonly notes: Notes;
  readonly covers: Covers;
  /** Today's date, as "YYYY-MM-DD". */
  readonly today: () => string;
  readonly notify: Notify;
}

/**
 * The workflows as a vault's settings shape them. This is the one place that
 * reads the settings: each workflow is handed its folder, and the way to
 * write an author's note, and knows nothing of where they came from.
 */
export function workflowsFor(settings: Settings, ports: Ports): Workflows {
  const authorNote = AUTHOR_NOTES[settings.authorNotes];
  return {
    createAuthorable: new CreateAuthorable(ports.notes, settings.authorablesFolder, (name) =>
      authorNote(name, settings.authorsFolder),
    ),
    fetchCover: new FetchCover(ports.covers, ports.notes, settings.coversFolder, ports.notify),
    markReading: new MarkReading(ports.notes, ports.today, ports.notify),
  };
}
