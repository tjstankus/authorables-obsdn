import { describe, expect, it } from 'vitest';
import { coverFilename } from '../../src/domain/coverFilename';

describe('coverFilename', () => {
  it('is the dasherized title, then the ISBN', () => {
    expect(coverFilename('Writing Down the Bones', '9780834821132', 'jpg')).toBe(
      'writing-down-the-bones_9780834821132.jpg',
    );
  });

  it('ends in the extension of the image', () => {
    expect(coverFilename('Dune', '0834821133', 'png')).toBe('dune_0834821133.png');
  });

  it('calls a book with no known title untitled', () => {
    expect(coverFilename(null, '9780834821132', 'jpg')).toBe('untitled_9780834821132.jpg');
  });

  it('calls a title with nothing to dasherize untitled', () => {
    expect(coverFilename('?!', '9780834821132', 'jpg')).toBe('untitled_9780834821132.jpg');
  });
});
