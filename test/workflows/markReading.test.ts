import { beforeEach, describe, expect, it } from 'vitest';
import { MarkReading } from '../../src/workflows/markReading';
import { FakeNotes } from '../fakes/fakeNotes';

const PATH = 'authorables/Gilead.md';
const AUTHORABLE = { kind: 'authorable' };

describe('MarkReading', () => {
  let notes: FakeNotes;
  let said: string[];
  let markReading: MarkReading;

  beforeEach(() => {
    notes = new FakeNotes([PATH]);
    said = [];
    markReading = new MarkReading(notes, () => '2026-12-23', (message) => said.push(message));
  });

  it('records today as the day a reading started', async () => {
    await markReading.for({ path: PATH, properties: AUTHORABLE }, 'started_on')?.();

    expect(notes.properties.get(PATH)).toEqual({ started_on: ['2026-12-23'] });
    expect(said).toEqual(['Started reading on 2026-12-23']);
  });

  it('records today as the day a reading finished', async () => {
    await markReading.for({ path: PATH, properties: AUTHORABLE }, 'finished_on')?.();

    expect(notes.properties.get(PATH)).toEqual({ finished_on: ['2026-12-23'] });
    expect(said).toEqual(['Finished reading on 2026-12-23']);
  });

  it('adds to the days the note holds now, not the ones it was handed', async () => {
    notes.properties.set(PATH, { started_on: ['2026-01-02'] });

    await markReading.for({ path: PATH, properties: AUTHORABLE }, 'started_on')?.();

    expect(notes.properties.get(PATH)).toEqual({ started_on: ['2026-01-02', '2026-12-23'] });
  });

  it('has nothing to do for a note that is not an authorable', () => {
    expect(markReading.for({ path: PATH, properties: { kind: 'person' } }, 'started_on')).toBeNull();
  });
});
