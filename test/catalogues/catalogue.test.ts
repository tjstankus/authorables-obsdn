import { describe, expect, it } from 'vitest';
import { bookLookup, coverFinder } from '../../src/catalogues/catalogue';
import { utf8 } from '../fakes/bytes';
import { FakeHttp } from '../fakes/fakeHttp';
import { isbnOf } from '../fakes/isbnOf';
import { jpeg, png } from '../fakes/sampleImages';

const ISBN = isbnOf('9780834821132');
const PENGUIN = 'https://images.penguinrandomhouse.com/cover/d/9780834821132';
const AMAZON = 'https://m.media-amazon.com/images/P/0834821133.01._SCRM_.jpg';
const GOOGLE =
  'https://books.google.com/books/content?vid=ISBN9780834821132&printsec=frontcover&img=1&zoom=0';
const OPEN_LIBRARY =
  'https://openlibrary.org/api/books?bibkeys=ISBN:9780834821132&format=json&jscmd=data';
const APPLE = 'https://itunes.apple.com/lookup?isbn=9780834821132';

const quiet = (): void => undefined;

describe('coverFinder', () => {
  it('picks the largest cover among the cover-art sources', async () => {
    const http = new FakeHttp({ [PENGUIN]: jpeg(248, 400), [AMAZON]: jpeg(650, 1000) });

    expect((await coverFinder(http, quiet).best(ISBN))?.source).toBe('Amazon');
  });

  it('does not let a larger scan from Google Books beat a real cover', async () => {
    const http = new FakeHttp({ [PENGUIN]: jpeg(248, 400), [GOOGLE]: png(1852, 2678) });

    expect((await coverFinder(http, quiet).best(ISBN))?.source).toBe('Penguin Random House');
    expect(http.requested).not.toContain(GOOGLE);
  });

  it('turns to Google Books when no other source has a cover', async () => {
    const http = new FakeHttp({ [GOOGLE]: png(1852, 2678) });

    expect((await coverFinder(http, quiet).best(ISBN))?.source).toBe('Google Books');
  });

  it('has no cover when no source has one', async () => {
    expect(await coverFinder(new FakeHttp(), quiet).best(ISBN)).toBeNull();
  });
});

describe('bookLookup', () => {
  it('asks Open Library before Apple Books', async () => {
    const http = new FakeHttp({
      [OPEN_LIBRARY]: utf8('{"ISBN:9780834821132": {"title": "From Open Library"}}'),
      [APPLE]: utf8('{"results": [{"trackName": "From Apple"}]}'),
    });

    expect((await bookLookup(http, quiet).details(ISBN))?.title).toBe('From Open Library');
    expect(http.requested).not.toContain(APPLE);
  });

  it('turns to Apple Books for a book Open Library does not know', async () => {
    const http = new FakeHttp({ [APPLE]: utf8('{"results": [{"trackName": "From Apple"}]}') });

    expect((await bookLookup(http, quiet).details(ISBN))?.title).toBe('From Apple');
  });
});
