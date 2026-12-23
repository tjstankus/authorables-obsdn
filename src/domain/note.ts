/** A property as a note is given one: text, a list of text, or blank. */
export type PropertyValue = string | readonly string[] | null;

/** Properties in the order they are written. */
export type Properties = Readonly<Record<string, PropertyValue>>;

/** A note's properties as they are read back: whatever its YAML held. */
export type ReadProperties = Readonly<Record<string, unknown>>;

/** A note that is about to be created. */
export interface NoteDraft {
  /** Vault-relative, e.g. "people/John Doe.md". */
  readonly path: string;
  readonly properties: Properties;
  /** The text under the properties. */
  readonly body: string;
}

/** A wikilink to a note or file by name. */
export function wikilink(name: string): string {
  return `[[${name}]]`;
}
