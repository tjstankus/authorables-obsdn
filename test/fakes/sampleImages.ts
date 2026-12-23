import { concat } from './bytes';

/** The smallest byte strings that carry a readable size in each format. */

function uint16(value: number): number[] {
  return [value >> 8, value & 0xff];
}

function uint32(value: number): number[] {
  return [...uint16(Math.floor(value / 65536)), ...uint16(value % 65536)];
}

function ascii(text: string): number[] {
  return Array.from(text, (character) => character.charCodeAt(0));
}

function segment(marker: number, payload: readonly number[]): number[] {
  return [0xff, marker, ...uint16(payload.length + 2), ...payload];
}

export function jpeg(width: number, height: number, padding = 0): ArrayBuffer {
  const jfif = [...ascii('JFIF'), 0, ...new Array<number>(padding).fill(0)];
  const frame = [8, ...uint16(height), ...uint16(width), 3];
  return concat([0xff, 0xd8], segment(0xe0, jfif), segment(0xc2, frame));
}

export function png(width: number, height: number): ArrayBuffer {
  return concat(
    [0x89, ...ascii('PNG\r\n'), 0x1a, ...ascii('\n')],
    uint32(13),
    ascii('IHDR'),
    uint32(width),
    uint32(height),
    [8, 2, 0, 0, 0],
  );
}

export function gif(width: number, height: number): ArrayBuffer {
  return concat(ascii('GIF89a'), [width & 0xff, width >> 8], [height & 0xff, height >> 8]);
}
