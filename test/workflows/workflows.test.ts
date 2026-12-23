import { beforeEach, describe, expect, it } from 'vitest';
import type { Authorable } from '../../src/domain/authorable';
import { readImage } from '../../src/domain/image';
import { DEFAULT_SETTINGS, type Settings } from '../../src/domain/settings';
import { workflowsFor, type Ports, type Workflows } from '../../src/workflows/workflows';
import { FakeNotes } from '../fakes/fakeNotes';
import { jpeg } from '../fakes/sampleImages';

const GILEAD: Authorable = {
  title: 'Gilead',
  subtitle: null,
  authors: ['Marilynne Robinson'],
  kind: 'novel',
  format: 'paperback',
  isbn13: '9781250784018',
  isbn10: '1250784018',
};

const LIBRARY: Settings = {
  authorablesFolder: 'books',
  authorsFolder: 'authors',
  coversFolder: 'covers',
  authorNoteProperties: { kind: 'author' },
  authorableKinds: ['novel'],
};

describe('workflowsFor', () => {
  let notes: FakeNotes;
  let ports: Ports;

  beforeEach(() => {
    notes = new FakeNotes();
    const image = readImage(jpeg(600, 900));
    ports = {
      notes,
      covers: { best: () => Promise.resolve(image && { source: 'Amazon', image }) },
      today: () => '2026-12-23',
      notify: () => undefined,
    };
  });

  /** Creates Gilead and fetches its cover, as the plugin does on Create. */
  async function createWithCover(workflows: Workflows): Promise<void> {
    const created = await workflows.createAuthorable.call(GILEAD);
    if (!created.ok) throw new Error('not created');
    await workflows.fetchCover.for(created.value)?.();
  }

  it('by default files authors as people and covers as attachments', async () => {
    await createWithCover(workflowsFor(DEFAULT_SETTINGS, ports));

    expect(notes.created).toEqual(['people/Marilynne Robinson.md', 'authorables/Gilead.md']);
    expect(notes.properties.get('people/Marilynne Robinson.md')).toMatchObject({
      kind: 'person',
      person_kind: 'author',
    });
    expect([...notes.binaries.keys()]).toEqual(['attachments/gilead_9781250784018.jpg']);
  });

  it("files everything where the vault's settings say, with authors marked their way", async () => {
    await createWithCover(workflowsFor(LIBRARY, ports));

    expect(notes.created).toEqual(['authors/Marilynne Robinson.md', 'books/Gilead.md']);
    expect(notes.properties.get('authors/Marilynne Robinson.md')).toMatchObject({ kind: 'author' });
    expect([...notes.binaries.keys()]).toEqual(['covers/gilead_9781250784018.jpg']);
    expect(notes.properties.get('books/Gilead.md')).toMatchObject({
      cover: '[[gilead_9781250784018.jpg]]',
    });
  });

  it('marks a reading with the date it is given', async () => {
    notes.properties.set('books/Gilead.md', { kind: 'authorable' });
    const note = { path: 'books/Gilead.md', properties: { kind: 'authorable' } };

    await workflowsFor(LIBRARY, ports).markReading.for(note, 'started_on')?.();

    expect(notes.properties.get('books/Gilead.md')).toMatchObject({ started_on: ['2026-12-23'] });
  });
});
