import type { NoteDraft, Properties, ReadProperties } from '../../src/domain/note';
import type { Notes } from '../../src/workflows/notes';

/** A vault in memory. Records what was created, opened and written. */
export class FakeNotes implements Notes {
  /** Each note's properties, by path. */
  readonly properties = new Map<string, Record<string, unknown>>();
  readonly bodies = new Map<string, string>();
  readonly binaries = new Map<string, ArrayBuffer>();
  readonly opened: string[] = [];

  /** A vault that already holds a note at each of the paths. */
  constructor(paths: readonly string[] = []) {
    for (const path of paths) this.properties.set(path, {});
  }

  get created(): string[] {
    return [...this.bodies.keys()];
  }

  /** A link resolves to a note of that name in any folder. */
  resolves(name: string): boolean {
    return [...this.properties.keys()].some((path) => path.split('/').pop() === `${name}.md`);
  }

  exists(path: string): boolean {
    return this.properties.has(path) || this.binaries.has(path);
  }

  create(draft: NoteDraft): Promise<void> {
    this.properties.set(draft.path, { ...draft.properties });
    this.bodies.set(draft.path, draft.body);
    return Promise.resolve();
  }

  open(path: string): Promise<void> {
    this.opened.push(path);
    return Promise.resolve();
  }

  writeBinary(path: string, data: ArrayBuffer): Promise<void> {
    this.binaries.set(path, data);
    return Promise.resolve();
  }

  update(path: string, change: (current: ReadProperties) => Properties): Promise<void> {
    const current = this.properties.get(path);
    if (!current) return Promise.reject(new Error(`There is no file at ${path}`));

    Object.assign(current, change(current));
    return Promise.resolve();
  }
}
