import { describe, expect, it } from 'vitest';
import { SourceError } from '../../src/catalogues/http';
import { list, object, readJson, text } from '../../src/catalogues/json';
import { utf8 } from '../fakes/bytes';

describe('readJson', () => {
  it('reads the object a source answered with', () => {
    expect(readJson(utf8('{"title": "Gilead"}'))).toEqual({ title: 'Gilead' });
  });

  it('reads no answer as an empty object', () => {
    expect(readJson(null)).toEqual({});
  });

  it('reads JSON that is not an object as an empty one', () => {
    expect(readJson(utf8('[1, 2]'))).toEqual({});
  });

  it('raises a SourceError for an unreadable answer', () => {
    expect(() => readJson(utf8('<html>'))).toThrow(new SourceError('answered with unreadable JSON'));
  });
});

describe('digging into JSON', () => {
  it('takes an object only when it is one', () => {
    expect(object({ a: 1 })).toEqual({ a: 1 });
    expect(object(null)).toEqual({});
    expect(object(['a'])).toEqual({});
    expect(object('a')).toEqual({});
  });

  it('takes a list only when it is one', () => {
    expect(list([1, 2])).toEqual([1, 2]);
    expect(list({ length: 2 })).toEqual([]);
    expect(list(undefined)).toEqual([]);
  });

  it('takes text only when it is text with something in it', () => {
    expect(text(' Gilead ')).toBe('Gilead');
    expect(text('   ')).toBeNull();
    expect(text(42)).toBeNull();
    expect(text(undefined)).toBeNull();
  });
});
