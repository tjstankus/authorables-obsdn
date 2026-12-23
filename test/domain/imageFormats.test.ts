import { describe, expect, it } from 'vitest';
import { gif } from '../../src/domain/gif';
import { jpeg } from '../../src/domain/jpeg';
import { png } from '../../src/domain/png';
import { concat, truncate, utf8 } from '../fakes/bytes';
import * as samples from '../fakes/sampleImages';

function view(bytes: ArrayBuffer): Uint8Array {
  return new Uint8Array(bytes);
}

describe('jpeg', () => {
  it('reads the size from the frame segment', () => {
    expect(jpeg.size(view(samples.jpeg(1400, 2164)))).toEqual({ width: 1400, height: 2164 });
  });

  it('skips over segments of any length before the frame', () => {
    expect(jpeg.size(view(samples.jpeg(600, 900, 5000)))).toEqual({ width: 600, height: 900 });
  });

  it('ignores what follows the frame', () => {
    const withData = concat(view(samples.jpeg(600, 900)), view(utf8('compressed image data')));

    expect(jpeg.size(view(withData))).toEqual({ width: 600, height: 900 });
  });

  it('does not read other formats', () => {
    expect(jpeg.size(view(samples.png(600, 900)))).toBeNull();
    expect(jpeg.size(new Uint8Array())).toBeNull();
  });

  it('has no size when the file ends before its frame', () => {
    expect(jpeg.size(view(truncate(samples.jpeg(600, 900), 11)))).toBeNull();
  });

  it('has no size when the file ends inside a segment header', () => {
    expect(jpeg.size(view(truncate(samples.jpeg(600, 900), 5)))).toBeNull();
  });

  it('has no size when the file ends inside its frame', () => {
    const whole = samples.jpeg(600, 900);

    expect(jpeg.size(view(truncate(whole, whole.byteLength - 3)))).toBeNull();
  });

  it('has no size with garbage where a segment should be', () => {
    expect(jpeg.size(view(concat([0xff, 0xd8], view(utf8('garbage')))))).toBeNull();
  });

  it('names its files .jpg', () => {
    expect(jpeg.extension).toBe('jpg');
  });
});

describe('png', () => {
  it('reads the size from the header chunk', () => {
    expect(png.size(view(samples.png(575, 750)))).toEqual({ width: 575, height: 750 });
  });

  it('reads sizes that need all four bytes', () => {
    expect(png.size(view(samples.png(70_000, 100_000)))).toEqual({ width: 70_000, height: 100_000 });
  });

  it('does not read other formats', () => {
    expect(png.size(view(samples.jpeg(600, 900)))).toBeNull();
  });

  it('has no size when the header chunk is not first', () => {
    const bytes = view(samples.png(575, 750)).slice();
    bytes[12] = 0x58;

    expect(png.size(bytes)).toBeNull();
  });

  it('has no size when the file ends inside its header', () => {
    expect(png.size(view(truncate(samples.png(575, 750), 20)))).toBeNull();
  });

  it('names its files .png', () => {
    expect(png.extension).toBe('png');
  });
});

describe('gif', () => {
  it('reads the size after the version, least significant byte first', () => {
    expect(gif.size(view(samples.gif(300, 513)))).toEqual({ width: 300, height: 513 });
  });

  it('reads the older version too', () => {
    const bytes = view(samples.gif(1, 1)).slice();
    bytes[4] = '7'.charCodeAt(0);

    expect(gif.size(bytes)).toEqual({ width: 1, height: 1 });
  });

  it('does not read other formats', () => {
    expect(gif.size(view(samples.png(600, 900)))).toBeNull();
  });

  it('has no size when the file ends inside its header', () => {
    expect(gif.size(view(truncate(samples.gif(300, 513), 8)))).toBeNull();
  });

  it('names its files .gif', () => {
    expect(gif.extension).toBe('gif');
  });
});
