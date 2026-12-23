// @vitest-environment jsdom
// The feed is read with the browser's DOMParser, which Obsidian has on every
// platform and Node does not.
import { describe, expect, it } from 'vitest';
import { SourceError } from '../../../src/catalogues/http';
import { GoogleBooks } from '../../../src/catalogues/sources/googleBooks';
import { utf8 } from '../../fakes/bytes';
import { FakeHttp } from '../../fakes/fakeHttp';
import { isbnOf } from '../../fakes/isbnOf';

const ISBN = isbnOf('0834821133');
const FEED = 'https://www.google.com/books/feeds/volumes?q=isbn:9780834821132';
const HEADER =
  "<?xml version='1.0' encoding='UTF-8'?>" +
  "<feed xmlns='http://www.w3.org/2005/Atom' xmlns:dc='http://purl.org/dc/terms'>" +
  "<title type='text'>Search results for isbn:9780834821132</title>";

function feed(...entries: string[]): string {
  return `${HEADER}${entries.map((entry) => `<entry>${entry}</entry>`).join('')}</feed>`;
}

const FOUND = feed(
  "<title type='text'>Writing Down the Bones</title>" +
    '<dc:creator>Natalie Goldberg</dc:creator>' +
    '<dc:identifier>ISBN:9780834821132</dc:identifier>' +
    '<dc:title>Writing Down the Bones</dc:title>' +
    '<dc:title>Freeing the Writer Within</dc:title>',
  '<dc:title>Another Volume</dc:title>',
);

function source(answer?: string): GoogleBooks {
  return new GoogleBooks(new FakeHttp(answer === undefined ? {} : { [FEED]: utf8(answer) }));
}

describe('Google Books', () => {
  it('has a name', () => {
    expect(source().name).toBe('Google Books');
  });

  it('asks for the largest scan filed under the ISBN-13', async () => {
    expect(await source().coverUrl(ISBN)).toBe(
      'https://books.google.com/books/content?vid=ISBN9780834821132&printsec=frontcover&img=1&zoom=0',
    );
  });

  it('knows the title, subtitle and authors of the first volume', async () => {
    expect(await source(FOUND).details(ISBN)).toEqual({
      title: 'Writing Down the Bones',
      subtitle: 'Freeing the Writer Within',
      authors: ['Natalie Goldberg'],
    });
  });

  it('has no subtitle for a volume with one title', async () => {
    const answer = feed('<dc:title>Gilead</dc:title><dc:creator>Marilynne Robinson</dc:creator>');

    expect(await source(answer).details(ISBN)).toEqual({
      title: 'Gilead',
      subtitle: null,
      authors: ['Marilynne Robinson'],
    });
  });

  it('has no details for a volume with no title', async () => {
    expect(await source(feed('<dc:creator>Somebody</dc:creator>')).details(ISBN)).toBeNull();
  });

  it('has no details for a search with no volumes', async () => {
    expect(await source(feed()).details(ISBN)).toBeNull();
  });

  it('has no details when there is no answer', async () => {
    expect(await source().details(ISBN)).toBeNull();
  });

  it('raises a SourceError for an answer that is not XML', async () => {
    await expect(source('Sorry, unusual traffic').details(ISBN)).rejects.toThrow(
      new SourceError('answered with unreadable XML'),
    );
  });
});
