import { DEFAULT_AUTHORABLE_KINDS, readKinds } from './kinds';

/** The ways an author's note can be marked. */
export const AUTHOR_NOTE_STYLES = ['person', 'author'] as const;

export type AuthorNoteStyle = (typeof AUTHOR_NOTE_STYLES)[number];

/** What a vault can choose about how the plugin files its notes. */
export interface Settings {
  /** Where authorable notes go. */
  readonly authorablesFolder: string;
  /** Where author notes go. */
  readonly authorsFolder: string;
  /** Where cover images go. */
  readonly coversFolder: string;
  /** How an author's note is marked. */
  readonly authorNotes: AuthorNoteStyle;
  /** The kinds the form offers for an authorable, in order. */
  readonly authorableKinds: readonly string[];
}

export const DEFAULT_SETTINGS: Settings = {
  authorablesFolder: 'authorables',
  authorsFolder: 'people',
  coversFolder: 'attachments',
  authorNotes: 'person',
  authorableKinds: DEFAULT_AUTHORABLE_KINDS,
};

/** A vault-relative folder, without surrounding space or slashes; `fallback` when there is none. */
function folder(stored: unknown, fallback: string): string {
  const name = typeof stored === 'string' ? stored.trim().replace(/^\/+|\/+$/g, '') : '';
  return name || fallback;
}

function authorNoteStyle(stored: unknown): AuthorNoteStyle {
  return AUTHOR_NOTE_STYLES.find((style) => style === stored) ?? DEFAULT_SETTINGS.authorNotes;
}

/**
 * The settings in what a vault has stored, which may be nothing, incomplete
 * or damaged, or in what someone has just typed into the settings screen.
 * Whatever is missing or unusable takes its default.
 */
export function readSettings(stored: unknown): Settings {
  const values: Readonly<Record<string, unknown>> = { ...(stored as object | null | undefined) };
  return {
    authorablesFolder: folder(values.authorablesFolder, DEFAULT_SETTINGS.authorablesFolder),
    authorsFolder: folder(values.authorsFolder, DEFAULT_SETTINGS.authorsFolder),
    coversFolder: folder(values.coversFolder, DEFAULT_SETTINGS.coversFolder),
    authorNotes: authorNoteStyle(values.authorNotes),
    authorableKinds: readKinds(values.authorableKinds),
  };
}

/**
 * Each setting as the text someone edits: a list is one entry per line.
 * `readSettings` reads this form back, as well as the stored one.
 */
export function settingsAsText(settings: Settings): Readonly<Record<keyof Settings, string>> {
  return { ...settings, authorableKinds: settings.authorableKinds.join('\n') };
}
