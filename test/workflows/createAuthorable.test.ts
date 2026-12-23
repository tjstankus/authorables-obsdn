import { describe, expect, it } from 'vitest';
import type { Authorable } from '../../src/domain/authorable';
import { err } from '../../src/domain/result';
import { CreateAuthorable } from '../../src/workflows/createAuthorable';
import { FakeNotes } from '../fakes/fakeNotes';

const FOLDERS = { authorables: 'authorables', people: 'people' };

const GOOD_OMENS: Authorable = {
  title: 'Good Omens',
  subtitle: null,
  authors: ['Neil Gaiman', 'Terry Pratchett'],
  kind: 'novel',
  format: 'paperback',
  isbn13: '9780060853983',
  isbn10: '0060853980',
};

describe('CreateAuthorable', () => {
  it('creates the note and shows it', async () => {
    const notes = new FakeNotes();

    const created = await new CreateAuthorable(notes, FOLDERS).call(GOOD_OMENS);

    expect(created).toMatchObject({ ok: true, value: { path: 'authorables/Good Omens.md' } });
    expect(notes.properties.get('authorables/Good Omens.md')).toMatchObject({
      kind: 'authorable',
      authors: ['[[Neil Gaiman]]', '[[Terry Pratchett]]'],
      isbn_13: '9780060853983',
    });
    expect(notes.opened).toEqual(['authorables/Good Omens.md']);
  });

  it('creates a note for each author who has none', async () => {
    const notes = new FakeNotes(['people/Neil Gaiman.md']);

    await new CreateAuthorable(notes, FOLDERS).call(GOOD_OMENS);

    expect(notes.created).toEqual(['people/Terry Pratchett.md', 'authorables/Good Omens.md']);
    expect(notes.properties.get('people/Terry Pratchett.md')).toMatchObject({
      kind: 'person',
      person_kind: 'author',
    });
  });

  it('creates no person notes for a work with no authors', async () => {
    const notes = new FakeNotes();

    await new CreateAuthorable(notes, FOLDERS).call({ ...GOOD_OMENS, authors: [] });

    expect(notes.created).toEqual(['authorables/Good Omens.md']);
  });

  it('leaves a note that is already there alone, and says so against the title', async () => {
    const notes = new FakeNotes(['authorables/Good Omens.md']);

    const created = await new CreateAuthorable(notes, FOLDERS).call(GOOD_OMENS);

    expect(created).toEqual(err({ title: 'authorables/Good Omens.md already exists' }));
    expect(notes.created).toEqual([]);
    expect(notes.opened).toEqual([]);
  });

  it('files notes in the folders it is given', async () => {
    const notes = new FakeNotes();

    await new CreateAuthorable(notes, { authorables: 'books', people: 'writers' }).call(GOOD_OMENS);

    expect(notes.created).toEqual([
      'writers/Neil Gaiman.md',
      'writers/Terry Pratchett.md',
      'books/Good Omens.md',
    ]);
  });
});
