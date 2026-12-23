import { describe, expect, it } from 'vitest';
import { sha256 } from '../../src/catalogues/digest';
import { KNOWN_DIGESTS, Placeholders } from '../../src/catalogues/placeholders';
import { readImage, type Image } from '../../src/domain/image';
import { gif, jpeg } from '../fakes/sampleImages';

function image(bytes: ArrayBuffer): Image {
  const read = readImage(bytes);
  if (!read) throw new Error('not an image');
  return read;
}

describe('Placeholders', () => {
  it('does not include a real cover', async () => {
    expect(await new Placeholders().includes(image(jpeg(1400, 2164)))).toBe(false);
  });

  it('includes an image with a known digest', async () => {
    const standIn = image(jpeg(297, 449));
    const placeholders = new Placeholders([await sha256(standIn.bytes)]);

    expect(await placeholders.includes(standIn)).toBe(true);
    expect(await placeholders.includes(image(jpeg(297, 450)))).toBe(false);
  });

  it('includes an image too narrow to be a cover', async () => {
    expect(await new Placeholders().includes(image(gif(1, 1)))).toBe(true);
    expect(await new Placeholders([], 100).includes(image(jpeg(99, 2000)))).toBe(true);
  });

  it('includes an image too short to be a cover', async () => {
    expect(await new Placeholders([], 100).includes(image(jpeg(2000, 99)))).toBe(true);
    expect(await new Placeholders([], 100).includes(image(jpeg(100, 100)))).toBe(false);
  });

  it('knows each stand-in by a SHA-256 and a description', () => {
    for (const [digest, description] of Object.entries(KNOWN_DIGESTS)) {
      expect(digest).toMatch(/^[0-9a-f]{64}$/);
      expect(description).not.toBe('');
    }
  });
});
