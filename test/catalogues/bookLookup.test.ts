import { describe, expect, it } from 'vitest';
import { BookLookup } from '../../src/catalogues/bookLookup';
import type { BookDetails } from '../../src/catalogues/source';
import { BrokenSource, FakeSource, FaultySource } from '../fakes/fakeSources';
import { isbnOf } from '../fakes/isbnOf';

const ISBN = isbnOf('9780834821132');
const BONES: BookDetails = {
  title: 'Writing Down the Bones',
  subtitle: 'Freeing the Writer Within',
  authors: ['Natalie Goldberg'],
};

describe('BookLookup', () => {
  it('answers with what the first source that knows the book says', async () => {
    const second = new FakeSource('Second', { details: BONES });
    const third = new FakeSource('Third', { details: { ...BONES, title: 'Other' } });
    const lookup = new BookLookup([new FakeSource('First'), second, third], () => undefined);

    expect(await lookup.details(ISBN)).toEqual(BONES);
    expect(third.asked).toBe(0);
  });

  it('answers with nothing when no source knows the book', async () => {
    expect(await new BookLookup([new FakeSource('Only')], () => undefined).details(ISBN)).toBeNull();
    expect(await new BookLookup([], () => undefined).details(ISBN)).toBeNull();
  });

  it('carries on past a source that cannot be reached, and logs it', async () => {
    const log: string[] = [];
    const sources = [new BrokenSource('Flaky'), new FakeSource('Steady', { details: BONES })];

    expect(await new BookLookup(sources, (line) => log.push(line)).details(ISBN)).toEqual(BONES);
    expect(log).toEqual(['Flaky: lookup failed (timed out)']);
  });

  it('does not hide a bug in a source', async () => {
    const looking = new BookLookup([new FaultySource('Buggy')], () => undefined).details(ISBN);

    await expect(looking).rejects.toThrow(TypeError);
  });
});
