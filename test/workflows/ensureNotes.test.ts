import { describe, expect, it } from 'vitest';
import type { NoteDraft } from '../../src/domain/note';
import { ensureNotes } from '../../src/workflows/ensureNotes';
import { FakeNotes } from '../fakes/fakeNotes';

/** Writes a recognisable note for a name, in a folder called "made". */
function draftFor(name: string): NoteDraft {
  return { path: `made/${name}.md`, properties: { kind: 'made' }, body: `# ${name}\n` };
}

describe('ensureNotes', () => {
  it('creates the note that was drafted for a name without one', async () => {
    const notes = new FakeNotes();

    const created = await ensureNotes(notes, ['Brian Dillon'], draftFor);

    expect(created).toEqual(['Brian Dillon']);
    expect(notes.properties.get('made/Brian Dillon.md')).toEqual({ kind: 'made' });
    expect(notes.bodies.get('made/Brian Dillon.md')).toBe('# Brian Dillon\n');
  });

  it('leaves names that have a note alone, wherever the note is', async () => {
    const notes = new FakeNotes(['archive/Jane Doe.md']);

    const created = await ensureNotes(notes, ['Jane Doe', 'Brian Dillon'], draftFor);

    expect(created).toEqual(['Brian Dillon']);
    expect(notes.created).toEqual(['made/Brian Dillon.md']);
  });

  it('creates nothing for no names', async () => {
    const notes = new FakeNotes();

    expect(await ensureNotes(notes, [], draftFor)).toEqual([]);
    expect(notes.created).toEqual([]);
  });
});
