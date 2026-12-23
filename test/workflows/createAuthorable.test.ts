import { describe, expect, it } from 'vitest';
import type { Authorable } from '../../src/domain/authorable';
import type { NoteDraft } from '../../src/domain/note';
import { err } from '../../src/domain/result';
import { CreateAuthorable } from '../../src/workflows/createAuthorable';
import { FakeNotes } from '../fakes/fakeNotes';

const GOOD_OMENS: Authorable = {
  title: 'Good Omens',
  subtitle: null,
  authors: ['Neil Gaiman', 'Terry Pratchett'],
  kind: 'novel',
  format: 'paperback',
  isbn13: '9780060853983',
  isbn10: '0060853980',
};

/** Writes a recognisable author note, in a folder called "writers". */
function authorNote(name: string): NoteDraft {
  return { path: `writers/${name}.md`, properties: { kind: 'writer' }, body: `# ${name}\n` };
}

function createAuthorable(notes: FakeNotes, folder = 'authorables'): CreateAuthorable {
  return new CreateAuthorable(notes, folder, authorNote);
}

describe('CreateAuthorable', () => {
  it('creates the note and shows it', async () => {
    const notes = new FakeNotes();

    const created = await createAuthorable(notes).call(GOOD_OMENS);

    expect(created).toMatchObject({ ok: true, value: { path: 'authorables/Good Omens.md' } });
    expect(notes.properties.get('authorables/Good Omens.md')).toMatchObject({
      kind: 'authorable',
      authors: ['[[Neil Gaiman]]', '[[Terry Pratchett]]'],
      isbn_13: '9780060853983',
    });
    expect(notes.opened).toEqual(['authorables/Good Omens.md']);
  });

  it('creates the note it was given for each author who has none', async () => {
    const notes = new FakeNotes(['people/Neil Gaiman.md']);

    await createAuthorable(notes).call(GOOD_OMENS);

    expect(notes.created).toEqual(['writers/Terry Pratchett.md', 'authorables/Good Omens.md']);
    expect(notes.properties.get('writers/Terry Pratchett.md')).toEqual({ kind: 'writer' });
  });

  it('creates no author notes for a work with no authors', async () => {
    const notes = new FakeNotes();

    await createAuthorable(notes).call({ ...GOOD_OMENS, authors: [] });

    expect(notes.created).toEqual(['authorables/Good Omens.md']);
  });

  it('leaves a note that is already there alone, and says so against the title', async () => {
    const notes = new FakeNotes(['authorables/Good Omens.md']);

    const created = await createAuthorable(notes).call(GOOD_OMENS);

    expect(created).toEqual(err({ title: 'authorables/Good Omens.md already exists' }));
    expect(notes.created).toEqual([]);
    expect(notes.opened).toEqual([]);
  });

  it('files the note in the folder it is given', async () => {
    const notes = new FakeNotes();

    await createAuthorable(notes, 'books').call({ ...GOOD_OMENS, authors: [] });

    expect(notes.created).toEqual(['books/Good Omens.md']);
  });
});
