import { ascii, littleEndian, startsWith } from './binary';
import { sizeOf, type ImageFormat, type Size } from './imageFormat';

const VERSIONS = [ascii('GIF87a'), ascii('GIF89a')];
const WIDTH_OFFSET = 6;

/** A GIF opens with its version, then width (2) and height (2). */
function size(bytes: Uint8Array): Size | null {
  if (!VERSIONS.some((version) => startsWith(bytes, version))) return null;

  return sizeOf(littleEndian(bytes, WIDTH_OFFSET, 2), littleEndian(bytes, WIDTH_OFFSET + 2, 2));
}

export const gif: ImageFormat = { extension: 'gif', size };
