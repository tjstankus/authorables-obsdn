import { describe, expect, it } from 'vitest';
import type { BookDetails } from '../../src/catalogues/source';
import { EMPTY_FORM } from '../../src/domain/authorable';
import { PrefillForm, type Lookup } from '../../src/workflows/prefillForm';

function lookupWith(details: BookDetails | null): Lookup & { asked: string[] } {
  const asked: string[] = [];
  return {
    asked,
    details: (isbn) => {
      asked.push(isbn.isbn13);
      return Promise.resolve(details);
    },
  };
}

describe('PrefillForm', () => {
  it('fills in the book the ISBN belongs to', async () => {
    const lookup = lookupWith({
      title: 'Good Omens',
      subtitle: 'The Nice and Accurate Prophecies',
      authors: ['Neil Gaiman', 'Terry Pratchett'],
    });

    expect(await new PrefillForm(lookup).fromIsbn('978-0-06-085398-3')).toEqual({
      form: {
        title: 'Good Omens',
        subtitle: 'The Nice and Accurate Prophecies',
        authors: 'Neil Gaiman, Terry Pratchett',
        kind: '',
        format: '',
        isbn13: '9780060853983',
        isbn10: '0060853980',
      },
      notice: null,
    });
    expect(lookup.asked).toEqual(['9780060853983']);
  });

  it('leaves a missing subtitle blank', async () => {
    const lookup = lookupWith({ title: 'Gilead', subtitle: null, authors: [] });

    expect((await new PrefillForm(lookup).fromIsbn('9781250784018')).form).toMatchObject({
      title: 'Gilead',
      subtitle: '',
      authors: '',
    });
  });

  it('fills in only the ISBNs of a book no catalogue knows, and says so', async () => {
    expect(await new PrefillForm(lookupWith(null)).fromIsbn('9791090636071')).toEqual({
      form: { ...EMPTY_FORM, isbn13: '9791090636071', isbn10: '' },
      notice: 'No catalogue knows ISBN 9791090636071',
    });
  });

  it('gives an empty form for text that is no ISBN, says so, and looks nothing up', async () => {
    const lookup = lookupWith(null);

    expect(await new PrefillForm(lookup).fromIsbn('hello')).toEqual({
      form: EMPTY_FORM,
      notice: '"hello" is not a valid ISBN-10 or ISBN-13',
    });
    expect(lookup.asked).toEqual([]);
  });
});
