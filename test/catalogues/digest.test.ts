import { describe, expect, it } from 'vitest';
import { sha256 } from '../../src/catalogues/digest';
import { utf8 } from '../fakes/bytes';

describe('sha256', () => {
  it('is the digest of the bytes, in lowercase hex', async () => {
    expect(await sha256(utf8('abc'))).toBe(
      'ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad',
    );
  });

  it('keeps leading zeros', async () => {
    // The SHA-256 of the empty string ends in ...b855 and has zero nibbles inside.
    expect(await sha256(utf8(''))).toBe(
      'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855',
    );
  });
});
