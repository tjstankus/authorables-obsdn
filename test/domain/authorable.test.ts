import { describe, expect, it } from 'vitest';
import {
  authorableFrom,
  authorableNote,
  coverRequest,
  EMPTY_FORM,
  isAuthorable,
  type Authorable,
} from '../../src/domain/authorable';
import { err, ok } from '../../src/domain/result';

const GILEAD: Authorable = {
  title: 'Gilead',
  subtitle: null,
  authors: ['Marilynne Robinson'],
  kind: 'novel',
  format: 'paperback',
  isbn13: '9781250784018',
  isbn10: '1250784018',
};

describe('authorableFrom', () => {
  it('needs only a title', () => {
    expect(authorableFrom({ ...EMPTY_FORM, title: 'gilead' })).toEqual(
      ok({
        title: 'Gilead',
        subtitle: null,
        authors: [],
        kind: null,
        format: null,
        isbn13: null,
        isbn10: null,
      }),
    );
  });

  it('reads every field', () => {
    const form = {
      title: 'a swim in a pond in the rain',
      subtitle: '  In Which Four Russians Give a Master Class  ',
      authors: 'George Saunders, Jane Doe',
      kind: 'writing_craft',
      format: 'kindle',
      isbn10: '',
      isbn13: '978-1-9848-5603-6',
    } as const;

    expect(authorableFrom(form)).toEqual(
      ok({
        title: 'A Swim in a Pond in the Rain',
        subtitle: 'In Which Four Russians Give a Master Class',
        authors: ['George Saunders', 'Jane Doe'],
        kind: 'writing_craft',
        format: 'kindle',
        isbn13: '9781984856036',
        isbn10: '1984856030',
      }),
    );
  });

  it('requires a title', () => {
    expect(authorableFrom({ ...EMPTY_FORM, title: '   ' })).toEqual(
      err({ title: 'A title is required' }),
    );
  });

  it('refuses a title that leaves nothing to name the note', () => {
    expect(authorableFrom({ ...EMPTY_FORM, title: '?' })).toEqual(
      err({ title: 'The title has nothing a note can be named' }),
    );
  });

  it('reports everything that is wrong at once', () => {
    expect(authorableFrom({ ...EMPTY_FORM, isbn10: 'nope', isbn13: '123' })).toEqual(
      err({
        title: 'A title is required',
        isbn10: 'Not a valid ISBN-10',
        isbn13: 'Not a valid ISBN-13',
      }),
    );
  });
});

describe('authorableNote', () => {
  it('has every property, in order, blank where there is nothing to say', () => {
    const note = authorableNote(GILEAD, 'authorables');

    expect(note.path).toBe('authorables/Gilead.md');
    expect(note.body).toBe('\n# Gilead\n');
    expect(Object.entries(note.properties)).toEqual([
      ['kind', 'authorable'],
      ['authorable_kind', 'novel'],
      ['authorable_format', 'paperback'],
      ['authors', ['[[Marilynne Robinson]]']],
      ['tags', null],
      ['title', 'Gilead'],
      ['subtitle', null],
      ['isbn_13', '9781250784018'],
      ['isbn_10', '1250784018'],
      ['cover', null],
      ['started_on', null],
      ['finished_on', null],
    ]);
  });

  it('links each of several authors', () => {
    const note = authorableNote({ ...GILEAD, authors: ['Jane Doe', 'John Roe'] }, 'authorables');

    expect(note.properties.authors).toEqual(['[[Jane Doe]]', '[[John Roe]]']);
  });

  it('leaves authors blank when there are none', () => {
    expect(authorableNote({ ...GILEAD, authors: [] }, 'authorables').properties.authors).toBeNull();
  });

  it('names the note after the title, without what a note name cannot hold', () => {
    const note = authorableNote({ ...GILEAD, title: 'Essayism: On Form' }, 'books');

    expect(note.path).toBe('books/Essayism On Form.md');
    expect(note.properties.title).toBe('Essayism: On Form');
  });
});

describe('isAuthorable', () => {
  it('goes by the kind property', () => {
    expect(isAuthorable({ kind: 'authorable' })).toBe(true);
    expect(isAuthorable({ kind: 'person' })).toBe(false);
    expect(isAuthorable({})).toBe(false);
  });
});

describe('coverRequest', () => {
  it('uses the ISBN-13 and the title of an authorable', () => {
    const request = coverRequest({
      kind: 'authorable',
      title: 'Gilead',
      isbn_13: '9781250784018',
      isbn_10: '1250784018',
    });

    expect(request).toMatchObject({ title: 'Gilead', isbn: { given: '9781250784018' } });
  });

  it('falls back to the ISBN-10', () => {
    const request = coverRequest({ kind: 'authorable', isbn_13: null, isbn_10: '1250784018' });

    expect(request).toMatchObject({ title: null, isbn: { given: '1250784018' } });
  });

  it('reads an ISBN that was left unquoted, so parsed as a number', () => {
    const request = coverRequest({ kind: 'authorable', isbn_13: 9781250784018 });

    expect(request?.isbn.isbn13).toBe('9781250784018');
  });

  it('skips an invalid ISBN-13 for a valid ISBN-10', () => {
    const request = coverRequest({ kind: 'authorable', isbn_13: 'draft', isbn_10: '1250784018' });

    expect(request?.isbn.given).toBe('1250784018');
  });

  it('is nothing for an authorable without a valid ISBN', () => {
    expect(coverRequest({ kind: 'authorable', title: 'Gilead' })).toBeNull();
    expect(coverRequest({ kind: 'authorable', isbn_13: ['9781250784018'] })).toBeNull();
  });

  it('is nothing for a note that is not an authorable', () => {
    expect(coverRequest({ kind: 'person', isbn_13: '9781250784018' })).toBeNull();
  });
});
