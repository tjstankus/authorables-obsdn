import { describe, expect, it } from 'vitest';
import { amazon } from '../../../src/catalogues/sources/amazon';
import { penguinRandomHouse } from '../../../src/catalogues/sources/penguinRandomHouse';
import { isbnOf } from '../../fakes/isbnOf';

describe('Penguin Random House', () => {
  it('has a name', () => {
    expect(penguinRandomHouse.name).toBe('Penguin Random House');
  });

  it('files the full-size cover under the ISBN-13', async () => {
    expect(await penguinRandomHouse.coverUrl(isbnOf('0834821133'))).toBe(
      'https://images.penguinrandomhouse.com/cover/d/9780834821132',
    );
  });
});

describe('Amazon', () => {
  it('has a name', () => {
    expect(amazon.name).toBe('Amazon');
  });

  it('files the unscaled original under the ISBN-10', async () => {
    expect(await amazon.coverUrl(isbnOf('9780834821132'))).toBe(
      'https://m.media-amazon.com/images/P/0834821133.01._SCRM_.jpg',
    );
  });

  it('cannot have a cover for a book with no ISBN-10', async () => {
    expect(await amazon.coverUrl(isbnOf('9791090636071'))).toBeNull();
  });
});
