import { beforeEach, describe, expect, it } from 'vitest';
import type { Cover } from '../../src/catalogues/coverSearch';
import { readImage } from '../../src/domain/image';
import { FetchCover, type Covers } from '../../src/workflows/fetchCover';
import type { NoteAtHand } from '../../src/workflows/notes';
import { FakeNotes } from '../fakes/fakeNotes';
import { jpeg } from '../fakes/sampleImages';

const PATH = 'authorables/Gilead.md';
const GILEAD: NoteAtHand = {
  path: PATH,
  properties: { kind: 'authorable', title: 'Gilead', isbn_13: '9781250784018' },
};

function cover(source: string, bytes: ArrayBuffer): Cover {
  const image = readImage(bytes);
  if (!image) throw new Error('not an image');
  return { source, image };
}

/** A search that finds the given cover, and records the ISBNs it was asked for. */
function coversWith(found: Cover | null): Covers & { asked: string[] } {
  const asked: string[] = [];
  return {
    asked,
    best: (isbn) => {
      asked.push(isbn.isbn13);
      return Promise.resolve(found);
    },
  };
}

describe('FetchCover', () => {
  let notes: FakeNotes;
  let said: string[];

  beforeEach(() => {
    notes = new FakeNotes([PATH]);
    said = [];
  });

  function fetchCover(covers: Covers): FetchCover {
    return new FetchCover(covers, notes, 'attachments', (message) => said.push(message));
  }

  it('saves the best cover among the attachments and links it from the note', async () => {
    const bytes = jpeg(1400, 2164);
    const covers = coversWith(cover('Apple Books', bytes));

    await fetchCover(covers).for(GILEAD)?.();

    expect(covers.asked).toEqual(['9781250784018']);
    expect(notes.binaries.get('attachments/gilead_9781250784018.jpg')).toBe(bytes);
    expect(notes.properties.get(PATH)).toMatchObject({ cover: '[[gilead_9781250784018.jpg]]' });
    expect(said).toEqual([
      'Looking for a cover for ISBN 9781250784018',
      'Saved the 1400x2164 cover from Apple Books',
    ]);
  });

  it('names the file after the ISBN the note gives', async () => {
    const note = { path: PATH, properties: { kind: 'authorable', isbn_10: '1250784018' } };

    await fetchCover(coversWith(cover('Amazon', jpeg(600, 900)))).for(note)?.();

    expect([...notes.binaries.keys()]).toEqual(['attachments/untitled_1250784018.jpg']);
  });

  it('says so when no source has a cover, and changes nothing', async () => {
    await fetchCover(coversWith(null)).for(GILEAD)?.();

    expect(notes.binaries.size).toBe(0);
    expect(notes.properties.get(PATH)).toEqual({});
    expect(said).toContain('No cover found for ISBN 9781250784018');
  });

  it('says so, rather than failing, when the cover cannot be saved', async () => {
    const missing = { ...GILEAD, path: 'authorables/Gone.md' };

    await fetchCover(coversWith(cover('Amazon', jpeg(600, 900)))).for(missing)?.();

    expect(said).toContain(
      'The cover could not be saved: Error: There is no file at authorables/Gone.md',
    );
  });

  it('has nothing to do for an authorable with no ISBN', () => {
    const note = { path: PATH, properties: { kind: 'authorable', title: 'Gilead' } };

    expect(fetchCover(coversWith(null)).for(note)).toBeNull();
  });

  it('has nothing to do for a note that is not an authorable', () => {
    const note = { path: 'people/Jane Doe.md', properties: { kind: 'person' } };

    expect(fetchCover(coversWith(null)).for(note)).toBeNull();
  });
});
