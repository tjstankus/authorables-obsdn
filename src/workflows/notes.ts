import type { NoteDraft, Properties, ReadProperties } from '../domain/note';

/**
 * The vault, as much of it as the workflows need. Paths are vault-relative.
 * Folders a path needs are made on the way.
 */
export interface Notes {
  /** Whether a [[name]] link leads to a note, wherever in the vault it is. */
  resolves(name: string): boolean;
  /** Whether there is a file at the path. */
  exists(path: string): boolean;
  create(draft: NoteDraft): Promise<void>;
  /** Shows the note. */
  open(path: string): Promise<void>;
  /** Writes a file, replacing one already there. */
  writeBinary(path: string, data: ArrayBuffer): Promise<void>;
  /**
   * Changes a note's properties: `change` is given what they are now and
   * answers the ones to set. The rest are left as they are.
   */
  update(path: string, change: (current: ReadProperties) => Properties): Promise<void>;
}

/** A note as a workflow is handed one: where it is and what it says of itself. */
export interface NoteAtHand {
  readonly path: string;
  readonly properties: ReadProperties;
}

/** Tells the person something, briefly. */
export type Notify = (message: string) => void;

/** Something that can be done to a note, ready to run. */
export type Action = () => Promise<void>;
