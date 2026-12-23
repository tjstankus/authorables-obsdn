import { describe, expect, it } from 'vitest';
import { AUTHORABLE_FORMATS } from '../../src/domain/formats';
import { DEFAULT_AUTHORABLE_KINDS, readKinds } from '../../src/domain/kinds';

describe('the default kinds of authorable', () => {
  it('are these, in alphabetical order', () => {
    expect(DEFAULT_AUTHORABLE_KINDS).toEqual([
      'article',
      'autobiography',
      'biography',
      'clipping',
      'essay',
      'essay_collection',
      'memoir',
      'nonfiction',
      'novel',
      'novella',
      'play',
      'poem',
      'short_story',
      'short_story_collection',
      'writing_craft',
    ]);
  });
});

describe('readKinds', () => {
  it('takes a stored list as it is', () => {
    expect(readKinds(['novel', 'memoir'])).toEqual(['novel', 'memoir']);
  });

  it('reads typed text one kind per line, in the order typed', () => {
    expect(readKinds('poem\nnovel\nmemoir')).toEqual(['poem', 'novel', 'memoir']);
  });

  it('reads comma-separated text too', () => {
    expect(readKinds('poem, novel,memoir')).toEqual(['poem', 'novel', 'memoir']);
  });

  it('trims each kind and drops blanks', () => {
    expect(readKinds('  novel \n\n   \n memoir\n')).toEqual(['novel', 'memoir']);
    expect(readKinds([' novel ', ''])).toEqual(['novel']);
  });

  it('keeps a repeated kind once, where it first appears', () => {
    expect(readKinds('novel\nmemoir\nnovel')).toEqual(['novel', 'memoir']);
  });

  it('drops what is not text', () => {
    expect(readKinds(['novel', 7, null, ['memoir']])).toEqual(['novel']);
  });

  it('is the defaults when nothing usable is left', () => {
    expect(readKinds('')).toBe(DEFAULT_AUTHORABLE_KINDS);
    expect(readKinds([])).toBe(DEFAULT_AUTHORABLE_KINDS);
    expect(readKinds(undefined)).toBe(DEFAULT_AUTHORABLE_KINDS);
    expect(readKinds({ novel: true })).toBe(DEFAULT_AUTHORABLE_KINDS);
  });
});

describe('the formats of authorable', () => {
  it('are the four in use', () => {
    expect(AUTHORABLE_FORMATS).toEqual(['kindle', 'ebook', 'paperback', 'hardcover']);
  });
});
