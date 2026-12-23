import { describe, expect, it } from 'vitest';
import { both, err, ok } from '../../src/domain/result';

describe('Result', () => {
  it('wraps a value as a success', () => {
    expect(ok(5)).toEqual({ ok: true, value: 5 });
  });

  it('wraps an error as a failure', () => {
    expect(err('nope')).toEqual({ ok: false, error: 'nope' });
  });
});

describe('both', () => {
  it('is both values when both succeeded', () => {
    expect(both(ok(1), ok('two'))).toEqual(ok([1, 'two']));
  });

  it('is the error of the one that failed', () => {
    expect(both(err({ a: 'bad a' }), ok(2))).toEqual(err({ a: 'bad a' }));
    expect(both(ok(1), err({ b: 'bad b' }))).toEqual(err({ b: 'bad b' }));
  });

  it('merges the errors when both failed', () => {
    expect(both(err({ a: 'bad a' }), err({ b: 'bad b' }))).toEqual(err({ a: 'bad a', b: 'bad b' }));
  });
});
