import { describe, expect, it } from 'vitest';
import { SourceError } from '../../../src/catalogues/http';
import { AppleBooks } from '../../../src/catalogues/sources/appleBooks';
import { utf8 } from '../../fakes/bytes';
import { FakeHttp } from '../../fakes/fakeHttp';
import { isbnOf } from '../../fakes/isbnOf';

const ISBN = isbnOf('0834821133');
const LOOKUP = 'https://itunes.apple.com/lookup?isbn=9780834821132';
const ARTWORK = 'https://is1-ssl.mzstatic.com/image/thumb/Publication62/v4/01/18/dj.uevyhwaj.jpg';

function listing(fields: Record<string, string>): string {
  return JSON.stringify({ resultCount: 1, results: [fields] });
}

const FOUND = listing({
  trackName: 'Writing Down the Bones',
  artistName: 'Natalie Goldberg',
  artworkUrl60: `${ARTWORK}/60x60bb.jpg`,
  artworkUrl100: `${ARTWORK}/100x100bb.jpg`,
});

function source(answer?: string): AppleBooks {
  return new AppleBooks(new FakeHttp(answer === undefined ? {} : { [LOOKUP]: utf8(answer) }));
}

describe('Apple Books', () => {
  it('has a name', () => {
    expect(source().name).toBe('Apple Books');
  });

  it('asks for the artwork rendered at the largest size', async () => {
    expect(await source(FOUND).coverUrl(ISBN)).toBe(`${ARTWORK}/10000x10000bb.jpg`);
  });

  it('knows the title and the author', async () => {
    expect(await source(FOUND).details(ISBN)).toEqual({
      title: 'Writing Down the Bones',
      subtitle: null,
      authors: ['Natalie Goldberg'],
    });
  });

  it('separates several authors', async () => {
    const answer = listing({ trackName: 'Good Omens', artistName: 'Neil Gaiman & Terry Pratchett' });
    const three = listing({ trackName: 'Three', artistName: 'Ann Lee, Bo Ray & Cy Poe' });

    expect((await source(answer).details(ISBN))?.authors).toEqual(['Neil Gaiman', 'Terry Pratchett']);
    expect((await source(three).details(ISBN))?.authors).toEqual(['Ann Lee', 'Bo Ray', 'Cy Poe']);
  });

  it('lists no authors when the listing names none', async () => {
    expect((await source(listing({ trackName: 'Anonymous' })).details(ISBN))?.authors).toEqual([]);
  });

  it('has no cover or details for a book Apple does not sell', async () => {
    const unknown = source('{"resultCount": 0, "results": []}');

    expect(await unknown.coverUrl(ISBN)).toBeNull();
    expect(await unknown.details(ISBN)).toBeNull();
  });

  it('has no cover for a listing without artwork', async () => {
    expect(await source(listing({ trackName: 'Writing Down the Bones' })).coverUrl(ISBN)).toBeNull();
  });

  it('has no cover or details when there is no answer', async () => {
    expect(await source().coverUrl(ISBN)).toBeNull();
    expect(await source().details(ISBN)).toBeNull();
  });

  it('raises a SourceError for an unreadable answer', async () => {
    await expect(source('<html>').details(ISBN)).rejects.toThrow(SourceError);
  });
});
