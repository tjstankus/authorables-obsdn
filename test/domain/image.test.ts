import { describe, expect, it } from 'vitest';
import { dimensions, pixels, readImage } from '../../src/domain/image';
import { truncate, utf8 } from '../fakes/bytes';
import { gif, jpeg, png } from '../fakes/sampleImages';

describe('readImage', () => {
  it('reads a JPEG', () => {
    const bytes = jpeg(1400, 2164);

    expect(readImage(bytes)).toEqual({ bytes, extension: 'jpg', width: 1400, height: 2164 });
  });

  it('reads a PNG', () => {
    expect(readImage(png(575, 750))).toMatchObject({ extension: 'png', width: 575, height: 750 });
  });

  it('reads a GIF', () => {
    expect(readImage(gif(1, 1))).toMatchObject({ extension: 'gif', width: 1, height: 1 });
  });

  it('reads bytes that are not an image as nothing', () => {
    expect(readImage(utf8('<html>Not found</html>'))).toBeNull();
    expect(readImage(utf8(''))).toBeNull();
  });

  it('reads a truncated image as nothing', () => {
    expect(readImage(truncate(jpeg(1400, 2164), 12))).toBeNull();
  });
});

describe('an image', () => {
  it('has its area in pixels', () => {
    expect(pixels({ width: 1400, height: 2164 })).toBe(3_029_600);
  });

  it('reads as width by height', () => {
    expect(dimensions({ width: 1400, height: 2164 })).toBe('1400x2164');
  });
});
