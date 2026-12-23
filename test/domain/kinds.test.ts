import { describe, expect, it } from 'vitest';
import { AUTHORABLE_FORMATS } from '../../src/domain/formats';
import { AUTHORABLE_KINDS } from '../../src/domain/kinds';

describe('the kinds of authorable', () => {
  it('are the ones the Org workflow has, in its order', () => {
    expect(AUTHORABLE_KINDS).toEqual([
      'article',
      'clipping',
      'essay',
      'essay_collection',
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

describe('the formats of authorable', () => {
  it('are the four in use', () => {
    expect(AUTHORABLE_FORMATS).toEqual(['kindle', 'ebook', 'paperback', 'hardcover']);
  });
});
