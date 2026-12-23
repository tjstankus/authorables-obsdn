import { describe, expect, it } from 'vitest';
import { safeNoteName, titleCase } from '../../src/domain/names';

describe('titleCase', () => {
  it('keeps small words lowercase mid-title', () => {
    expect(titleCase('light in august')).toBe('Light in August');
    expect(titleCase('the old man and the sea')).toBe('The Old Man and the Sea');
    expect(titleCase('Light In August')).toBe('Light in August');
  });

  it('capitalizes a small word at the start or end', () => {
    expect(titleCase("a room of one's own")).toBe("A Room of One's Own");
    expect(titleCase('what we talk about')).toBe('What We Talk About');
    expect(titleCase('things to look out for')).toBe('Things to Look Out For');
  });

  it('capitalizes the word after a colon', () => {
    expect(titleCase('essayism: on form')).toBe('Essayism: On Form');
  });

  it('keeps the rest of each word as typed', () => {
    expect(titleCase('the NYRB classics')).toBe('The NYRB Classics');
    expect(titleCase('blood meridian by mcCarthy')).toBe('Blood Meridian by McCarthy');
  });

  it('applies the rule to each part of a hyphenated word', () => {
    expect(titleCase('state-of-the-art prose')).toBe('State-of-the-Art Prose');
  });

  it('trims and collapses whitespace', () => {
    expect(titleCase('  essayism   ')).toBe('Essayism');
    expect(titleCase('   ')).toBe('');
  });
});

describe('safeNoteName', () => {
  it('removes characters Obsidian disallows', () => {
    expect(safeNoteName('What? A "Title": Part #1 [draft] a/b|c^d\\e<f>*')).toBe(
      'What A Title Part 1 draft abcdef',
    );
    expect(safeNoteName('Brian Dillon')).toBe('Brian Dillon');
  });
});
