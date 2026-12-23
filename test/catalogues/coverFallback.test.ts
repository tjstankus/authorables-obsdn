import { describe, expect, it } from 'vitest';
import { CoverFallback, type CoverFinder } from '../../src/catalogues/coverFallback';
import type { Cover } from '../../src/catalogues/coverSearch';
import { readImage } from '../../src/domain/image';
import { isbnOf } from '../fakes/isbnOf';
import { jpeg } from '../fakes/sampleImages';

const ISBN = isbnOf('9780834821132');

function cover(source: string): Cover {
  const image = readImage(jpeg(600, 900));
  if (!image) throw new Error('not an image');
  return { source, image };
}

/** A finder with a canned answer, which counts how often it was asked. */
function finder(found: Cover | null): CoverFinder & { asked: number } {
  return {
    asked: 0,
    best() {
      this.asked += 1;
      return Promise.resolve(found);
    },
  };
}

describe('CoverFallback', () => {
  it('answers with the cover of the first finder, and asks no further', async () => {
    const later = finder(cover('Later'));

    const best = await new CoverFallback([finder(cover('First')), later]).best(ISBN);

    expect(best?.source).toBe('First');
    expect(later.asked).toBe(0);
  });

  it('falls back to the next finder when one comes back empty', async () => {
    const best = await new CoverFallback([finder(null), finder(cover('Second'))]).best(ISBN);

    expect(best?.source).toBe('Second');
  });

  it('has no cover when no finder has one', async () => {
    expect(await new CoverFallback([finder(null), finder(null)]).best(ISBN)).toBeNull();
    expect(await new CoverFallback([]).best(ISBN)).toBeNull();
  });
});
