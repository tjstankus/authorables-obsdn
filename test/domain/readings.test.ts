import { describe, expect, it } from 'vitest';
import { localDay, withDay } from '../../src/domain/readings';

describe('withDay', () => {
  it('starts a list from a blank property', () => {
    expect(withDay(null, '2026-12-23')).toEqual(['2026-12-23']);
    expect(withDay(undefined, '2026-12-23')).toEqual(['2026-12-23']);
  });

  it('adds the day to the end, for another reading', () => {
    expect(withDay(['2026-12-01'], '2027-06-10')).toEqual(['2026-12-01', '2027-06-10']);
  });

  it('makes a list of a single day that was not written as one', () => {
    expect(withDay('2026-12-01', '2027-06-10')).toEqual(['2026-12-01', '2027-06-10']);
  });

  it('does not add a day that is already there', () => {
    expect(withDay(['2026-12-01', '2026-12-23'], '2026-12-23')).toEqual(['2026-12-01', '2026-12-23']);
  });

  it('drops what is not a day', () => {
    expect(withDay(['2026-12-01', null, '', 7], '2026-12-23')).toEqual(['2026-12-01', '2026-12-23']);
  });
});

describe('localDay', () => {
  it('is the date where the person is, zero-padded', () => {
    expect(localDay(new Date(2026, 0, 5, 23, 59))).toBe('2026-01-05');
    expect(localDay(new Date(2026, 11, 23, 0, 0))).toBe('2026-12-23');
  });
});
