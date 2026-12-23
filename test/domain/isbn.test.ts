import { describe, expect, it } from 'vitest';
import { parseIsbn, type Isbn } from '../../src/domain/isbn';
import { err } from '../../src/domain/result';

function isbn(text: string): Isbn {
  const parsed = parseIsbn(text);
  if (!parsed.ok) throw new Error(parsed.error);
  return parsed.value;
}

describe('parseIsbn', () => {
  it('knows both forms of an ISBN-13', () => {
    expect(isbn('9780834821132')).toEqual({
      given: '9780834821132',
      isbn13: '9780834821132',
      isbn10: '0834821133',
    });
  });

  it('knows both forms of an ISBN-10', () => {
    expect(isbn('0834821133')).toEqual({
      given: '0834821133',
      isbn13: '9780834821132',
      isbn10: '0834821133',
    });
  });

  it('ignores hyphens and spaces', () => {
    expect(isbn('978-0834821132').isbn13).toBe('9780834821132');
    expect(isbn(' 978 0 8348 2113 2 ').isbn13).toBe('9780834821132');
  });

  it('remembers the form it was given in, without separators', () => {
    expect(isbn('978-0-8348-2113-2').given).toBe('9780834821132');
    expect(isbn('0-8348-2113-3').given).toBe('0834821133');
  });

  it('accepts an ISBN-10 that ends in the check character x', () => {
    expect(isbn('0-8044-2957-x')).toMatchObject({ given: '080442957X', isbn13: '9780804429573' });
  });

  it('converts an ISBN-13 to an ISBN-10 ending in X', () => {
    expect(isbn('9780804429573').isbn10).toBe('080442957X');
  });

  it('handles an ISBN-10 whose check digit is zero', () => {
    expect(isbn('9780306406157').isbn10).toBe('0306406152');
    expect(isbn('0306406152').isbn13).toBe('9780306406157');
  });

  it('gives a 979 ISBN-13 no ISBN-10', () => {
    expect(isbn('979-10-90636-07-1')).toMatchObject({ isbn13: '9791090636071', isbn10: null });
  });

  it('refuses a wrong check digit', () => {
    expect(parseIsbn('9780834821133').ok).toBe(false);
    expect(parseIsbn('0834821132').ok).toBe(false);
  });

  it('refuses the wrong number of digits', () => {
    expect(parseIsbn('12345').ok).toBe(false);
    expect(parseIsbn('').ok).toBe(false);
  });

  it('refuses letters', () => {
    expect(parseIsbn('97808348211ab').ok).toBe(false);
    expect(parseIsbn('X834821133').ok).toBe(false);
  });

  it('names what was given in the error', () => {
    expect(parseIsbn('978-1')).toEqual(err('"978-1" is not a valid ISBN-10 or ISBN-13'));
  });
});
