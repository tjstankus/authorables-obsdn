import { describe, expect, it } from 'vitest';
import { parseAuthors, splitName } from '../../src/domain/authors';

describe('parseAuthors', () => {
  it('splits names at commas', () => {
    expect(parseAuthors('Brian Dillon, Jane Doe')).toEqual(['Brian Dillon', 'Jane Doe']);
  });

  it('reads one name as one author', () => {
    expect(parseAuthors('Marilynne Robinson')).toEqual(['Marilynne Robinson']);
  });

  it('drops blanks', () => {
    expect(parseAuthors(' , Brian Dillon ,, ')).toEqual(['Brian Dillon']);
    expect(parseAuthors('')).toEqual([]);
  });

  it('makes each name safe for a note name', () => {
    expect(parseAuthors('bell hooks, A/B: Author')).toEqual(['bell hooks', 'AB Author']);
  });

  it('keeps a repeated name once', () => {
    expect(parseAuthors('Jane Doe, Jane  Doe')).toEqual(['Jane Doe']);
  });
});

describe('splitName', () => {
  it('splits at the last space', () => {
    expect(splitName('Brian Dillon')).toEqual({ firstName: 'Brian', lastName: 'Dillon' });
    expect(splitName('Ursula K. Guin')).toEqual({ firstName: 'Ursula K.', lastName: 'Guin' });
  });

  it('treats a single name as a first name', () => {
    expect(splitName('Plato')).toEqual({ firstName: 'Plato', lastName: '' });
    expect(splitName('')).toEqual({ firstName: '', lastName: '' });
  });

  it('ignores extra whitespace', () => {
    expect(splitName('  Brian   Dillon ')).toEqual({ firstName: 'Brian', lastName: 'Dillon' });
  });
});
