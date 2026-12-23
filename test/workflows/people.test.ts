import { describe, expect, it } from 'vitest';
import { ensurePersonNotes } from '../../src/workflows/people';
import { FakeNotes } from '../fakes/fakeNotes';

describe('ensurePersonNotes', () => {
  it("creates an author's note with the author kind and sections", async () => {
    const notes = new FakeNotes();

    const created = await ensurePersonNotes(notes, ['Brian Dillon'], { folder: 'people', kind: 'author' });

    expect(created).toEqual(['Brian Dillon']);
    expect(notes.properties.get('people/Brian Dillon.md')).toEqual({
      kind: 'person',
      person_kind: 'author',
      first_name: 'Brian',
      last_name: 'Dillon',
    });
    expect(notes.bodies.get('people/Brian Dillon.md')).toContain('Authorables.base#this_author');
  });

  it('leaves the kind blank for a person of no kind', async () => {
    const notes = new FakeNotes();

    await ensurePersonNotes(notes, ['John Doe'], { folder: 'people', kind: null });

    expect(notes.properties.get('people/John Doe.md')).toMatchObject({ person_kind: null });
  });

  it('puts new notes in the folder it is given', async () => {
    const notes = new FakeNotes();

    await ensurePersonNotes(notes, ['John Doe'], { folder: 'team/people', kind: null });

    expect(notes.created).toEqual(['team/people/John Doe.md']);
  });

  it('leaves people who have a note alone, wherever it is', async () => {
    const notes = new FakeNotes(['archive/Jane Doe.md']);

    const created = await ensurePersonNotes(notes, ['Jane Doe', 'Brian Dillon'], {
      folder: 'people',
      kind: 'author',
    });

    expect(created).toEqual(['Brian Dillon']);
    expect(notes.created).toEqual(['people/Brian Dillon.md']);
  });

  it('creates nothing for no names', async () => {
    const notes = new FakeNotes();

    expect(await ensurePersonNotes(notes, [], { folder: 'people', kind: null })).toEqual([]);
    expect(notes.created).toEqual([]);
  });
});
