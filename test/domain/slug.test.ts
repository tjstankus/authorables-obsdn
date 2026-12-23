import { describe, expect, it } from 'vitest';
import { dasherize } from '../../src/domain/slug';

describe('dasherize', () => {
  it('lowercases and joins words with dashes', () => {
    expect(dasherize('Writing Down the Bones')).toBe('writing-down-the-bones');
  });

  it('treats punctuation as a separator', () => {
    expect(dasherize('Zen Mind / Beginner_s Mind')).toBe('zen-mind-beginner-s-mind');
    expect(dasherize('Gödel, Escher, Bach: An Eternal Golden Braid')).toBe(
      'godel-escher-bach-an-eternal-golden-braid',
    );
  });

  it('does not split a word at an apostrophe', () => {
    expect(dasherize("The Hitchhiker's Guide")).toBe('the-hitchhikers-guide');
    expect(dasherize('Zen Mind, Beginner’s Mind')).toBe('zen-mind-beginners-mind');
  });

  it('drops accents and keeps the letters', () => {
    expect(dasherize('Les Misérables')).toBe('les-miserables');
  });

  it('leaves no dashes at either end', () => {
    expect(dasherize('  ¿What is Life?  ')).toBe('what-is-life');
  });

  it('keeps digits', () => {
    expect(dasherize('1984')).toBe('1984');
  });

  it('keeps letters of other scripts', () => {
    expect(dasherize('雪国')).toBe('雪国');
  });

  it('is empty for text with nothing to keep', () => {
    expect(dasherize('?!')).toBe('');
    expect(dasherize('')).toBe('');
  });
});
