import { describe, expect, it } from 'vitest';
import {
  authorMarksAsText,
  authorMarksProblem,
  authorNote,
  DEFAULT_AUTHOR_MARKS,
  readAuthorMarks,
} from '../../src/domain/authorNote';

describe('authorNote', () => {
  it("has the vault's marks, then the names, a heading and the table of works", () => {
    expect(authorNote('Brian Dillon', 'authors', { kind: 'author' })).toEqual({
      path: 'authors/Brian Dillon.md',
      properties: { kind: 'author', first_name: 'Brian', last_name: 'Dillon' },
      body: '\n# Brian Dillon\n\n![[authorables.base#this_author]]\n',
    });
  });

  it('writes the properties in the order they should read', () => {
    const { properties } = authorNote('Ursula K. Guin', 'people', DEFAULT_AUTHOR_MARKS);

    expect(Object.entries(properties)).toEqual([
      ['kind', 'person'],
      ['person_kind', 'author'],
      ['first_name', 'Ursula K.'],
      ['last_name', 'Guin'],
    ]);
  });

  it('leaves a missing last name blank', () => {
    expect(authorNote('Plato', 'authors', { kind: 'author' }).properties).toMatchObject({
      first_name: 'Plato',
      last_name: null,
    });
  });

  it('puts the note in the folder it is given', () => {
    expect(authorNote('Jane Doe', 'library/authors', {}).path).toBe('library/authors/Jane Doe.md');
  });

  it("keeps the author's own names over a mark of the same name", () => {
    const { properties } = authorNote('Jane Doe', 'authors', { first_name: 'Someone' });

    expect(properties).toEqual({ first_name: 'Jane', last_name: 'Doe' });
  });
});

describe('readAuthorMarks', () => {
  it('by default marks an author as a person whose kind is author', () => {
    expect(DEFAULT_AUTHOR_MARKS).toEqual({ kind: 'person', person_kind: 'author' });
    expect(readAuthorMarks(undefined)).toBe(DEFAULT_AUTHOR_MARKS);
  });

  it('takes stored marks as they are, in their order', () => {
    const marks = readAuthorMarks({ type: 'writer', kind: 'author' });

    expect(Object.entries(marks)).toEqual([
      ['type', 'writer'],
      ['kind', 'author'],
    ]);
  });

  it('reads typed text one property per line', () => {
    expect(readAuthorMarks('kind: person\nperson_kind: author')).toEqual({
      kind: 'person',
      person_kind: 'author',
    });
  });

  it('trims around keys and values, and needs no space after the colon', () => {
    expect(readAuthorMarks('  kind:author  \n\n url : https://example.org ')).toEqual({
      kind: 'author',
      url: 'https://example.org',
    });
  });

  it('leaves out what is not a property', () => {
    expect(readAuthorMarks('kind: author\nperson\n: nameless\nempty:')).toEqual({ kind: 'author' });
    expect(readAuthorMarks({ kind: 'author', rank: 7, note: ' ' })).toEqual({ kind: 'author' });
  });

  it('is the defaults when nothing usable is left', () => {
    expect(readAuthorMarks('')).toBe(DEFAULT_AUTHOR_MARKS);
    expect(readAuthorMarks('person')).toBe(DEFAULT_AUTHOR_MARKS);
    expect(readAuthorMarks({})).toBe(DEFAULT_AUTHOR_MARKS);
    expect(readAuthorMarks(['kind: author'])).toBe(DEFAULT_AUTHOR_MARKS);
    expect(readAuthorMarks(null)).toBe(DEFAULT_AUTHOR_MARKS);
    expect(readAuthorMarks(7)).toBe(DEFAULT_AUTHOR_MARKS);
  });
});

describe('authorMarksAsText', () => {
  it('is one property per line, as it would be typed', () => {
    expect(authorMarksAsText(DEFAULT_AUTHOR_MARKS)).toBe('kind: person\nperson_kind: author');
  });

  it('reads back as the same marks', () => {
    const marks = { kind: 'author', url: 'https://example.org' };

    expect(readAuthorMarks(authorMarksAsText(marks))).toEqual(marks);
  });
});

describe('authorMarksProblem', () => {
  it('finds nothing wrong with properties and blank lines', () => {
    expect(authorMarksProblem('kind: person\n\n  person_kind: author\n')).toBeNull();
    expect(authorMarksProblem('')).toBeNull();
  });

  it('points at the first line that is not a property', () => {
    expect(authorMarksProblem('kind: author\n person \nalso wrong')).toBe(
      '"person" is not a property: write it as key: value',
    );
  });

  it('counts a line with no key or no value as not a property', () => {
    expect(authorMarksProblem('kind:')).toBe('"kind:" is not a property: write it as key: value');
    expect(authorMarksProblem(': author')).toBe(
      '": author" is not a property: write it as key: value',
    );
  });
});
