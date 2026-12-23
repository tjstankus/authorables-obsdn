import { describe, expect, it } from 'vitest';
import { resolveIsbns } from '../../src/domain/isbnFields';
import { err, ok } from '../../src/domain/result';

describe('resolveIsbns', () => {
  it('is no ISBN when both fields are blank', () => {
    expect(resolveIsbns({ isbn10: '', isbn13: '  ' })).toEqual(ok({ isbn13: null, isbn10: null }));
  });

  it('fills in the ISBN-10 from the ISBN-13', () => {
    expect(resolveIsbns({ isbn10: '', isbn13: '978-0834821132' })).toEqual(
      ok({ isbn13: '9780834821132', isbn10: '0834821133' }),
    );
  });

  it('fills in the ISBN-13 from the ISBN-10', () => {
    expect(resolveIsbns({ isbn10: '0-8348-2113-3', isbn13: '' })).toEqual(
      ok({ isbn13: '9780834821132', isbn10: '0834821133' }),
    );
  });

  it('leaves the ISBN-10 out when a 979 ISBN-13 has none', () => {
    expect(resolveIsbns({ isbn10: '', isbn13: '9791090636071' })).toEqual(
      ok({ isbn13: '9791090636071', isbn10: null }),
    );
  });

  it('keeps two typed ISBNs as typed, even of different editions', () => {
    expect(resolveIsbns({ isbn10: '0306406152', isbn13: '9780834821132' })).toEqual(
      ok({ isbn13: '9780834821132', isbn10: '0306406152' }),
    );
  });

  it('refuses an invalid ISBN in either field', () => {
    expect(resolveIsbns({ isbn10: '0834821132', isbn13: '' })).toEqual(
      err({ isbn10: 'Not a valid ISBN-10' }),
    );
    expect(resolveIsbns({ isbn10: '', isbn13: '9780834821133' })).toEqual(
      err({ isbn13: 'Not a valid ISBN-13' }),
    );
  });

  it('refuses a valid ISBN in the field for the other length', () => {
    expect(resolveIsbns({ isbn10: '9780834821132', isbn13: '0834821133' })).toEqual(
      err({ isbn10: 'Not a valid ISBN-10', isbn13: 'Not a valid ISBN-13' }),
    );
  });
});
