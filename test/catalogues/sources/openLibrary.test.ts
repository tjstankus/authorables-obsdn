import { describe, expect, it } from 'vitest';
import { SourceError } from '../../../src/catalogues/http';
import { OpenLibrary } from '../../../src/catalogues/sources/openLibrary';
import { utf8 } from '../../fakes/bytes';
import { FakeHttp } from '../../fakes/fakeHttp';
import { isbnOf } from '../../fakes/isbnOf';

const ISBN = isbnOf('0262033844');
const API = 'https://openlibrary.org/api/books?bibkeys=ISBN:9780262033848&format=json&jscmd=data';

function source(answer?: string): OpenLibrary {
  return new OpenLibrary(new FakeHttp(answer === undefined ? {} : { [API]: utf8(answer) }));
}

function found(book: Record<string, unknown>): string {
  return JSON.stringify({ 'ISBN:9780262033848': book });
}

describe('Open Library', () => {
  it('has a name', () => {
    expect(source().name).toBe('Open Library');
  });

  it('asks for the original upload, with no stand-in', async () => {
    expect(await source().coverUrl(ISBN)).toBe(
      'https://covers.openlibrary.org/b/isbn/9780262033848.jpg?default=false',
    );
  });

  it('knows the title, subtitle and authors from the books API', async () => {
    const answer = found({
      title: 'Introduction to Algorithms',
      subtitle: 'Third Edition',
      number_of_pages: 1292,
      authors: [{ name: 'Thomas H. Cormen', url: 'https://example.org/a' }, { name: 'Clifford Stein' }],
    });

    expect(await source(answer).details(ISBN)).toEqual({
      title: 'Introduction to Algorithms',
      subtitle: 'Third Edition',
      authors: ['Thomas H. Cormen', 'Clifford Stein'],
    });
  });

  it('leaves out what the record does not say', async () => {
    expect(await source(found({ title: 'Gilead', authors: [{}, 'x'] })).details(ISBN)).toEqual({
      title: 'Gilead',
      subtitle: null,
      authors: [],
    });
  });

  it('has no details for an unknown book', async () => {
    expect(await source('{}').details(ISBN)).toBeNull();
  });

  it('has no details when there is no answer', async () => {
    expect(await source().details(ISBN)).toBeNull();
  });

  it('raises a SourceError for an unreadable answer', async () => {
    await expect(source('<html>').details(ISBN)).rejects.toThrow(SourceError);
  });
});
