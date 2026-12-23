import type { BookDetails } from '../catalogues/source';
import { EMPTY_FORM, type AuthorableForm } from '../domain/authorable';
import { parseIsbn, type Isbn } from '../domain/isbn';

/** Knows what a book is. */
export interface Lookup {
  details(isbn: Isbn): Promise<BookDetails | null>;
}

/** A form to start from, and anything the person should be told about it. */
export interface Prefill {
  readonly form: AuthorableForm;
  readonly notice: string | null;
}

function isbnFields(isbn: Isbn): Pick<AuthorableForm, 'isbn10' | 'isbn13'> {
  return { isbn13: isbn.isbn13, isbn10: isbn.isbn10 ?? '' };
}

function detailFields(details: BookDetails): Pick<AuthorableForm, 'title' | 'subtitle' | 'authors'> {
  return {
    title: details.title,
    subtitle: details.subtitle ?? '',
    authors: details.authors.join(', '),
  };
}

/** Fills in the New authorable form from an ISBN, as a scanned barcode gives one. */
export class PrefillForm {
  constructor(private readonly lookup: Lookup) {}

  /**
   * The form for the book with that ISBN. Text that is no ISBN gives an empty
   * form; a book no catalogue knows gives one with only its ISBNs. Either way
   * the notice says so.
   */
  async fromIsbn(text: string): Promise<Prefill> {
    const parsed = parseIsbn(text);
    if (!parsed.ok) return { form: EMPTY_FORM, notice: parsed.error };

    const isbn = parsed.value;
    const details = await this.lookup.details(isbn);
    if (!details) {
      return {
        form: { ...EMPTY_FORM, ...isbnFields(isbn) },
        notice: `No catalogue knows ISBN ${isbn.given}`,
      };
    }
    return { form: { ...EMPTY_FORM, ...isbnFields(isbn), ...detailFields(details) }, notice: null };
  }
}
