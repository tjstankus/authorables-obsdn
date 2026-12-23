import { bigEndian, startsWith } from './binary';
import { sizeOf, type ImageFormat, type Size } from './imageFormat';

const SIGNATURE = [0xff, 0xd8];
const MARKER_PREFIX = 0xff;
const START_OF_FRAME: ReadonlySet<number> = new Set([
  0xc0, 0xc1, 0xc2, 0xc3, 0xc5, 0xc6, 0xc7, 0xc9, 0xca, 0xcb, 0xcd, 0xce, 0xcf,
]);

/** A frame is marker (2), length (2), precision (1), then height (2) and width (2). */
function frameSize(bytes: Uint8Array, offset: number): Size | null {
  return sizeOf(bigEndian(bytes, offset + 7, 2), bigEndian(bytes, offset + 5, 2));
}

/**
 * A JPEG is a run of segments, each a marker (2 bytes) and a length (2) that
 * counts itself and the payload. The size is in the frame segment.
 */
function size(bytes: Uint8Array): Size | null {
  if (!startsWith(bytes, SIGNATURE)) return null;

  let offset = SIGNATURE.length;
  while (bytes[offset] === MARKER_PREFIX) {
    if (START_OF_FRAME.has(bytes[offset + 1] ?? 0)) return frameSize(bytes, offset);
    offset += 2 + (bigEndian(bytes, offset + 2, 2) ?? bytes.length);
  }
  return null;
}

export const jpeg: ImageFormat = { extension: 'jpg', size };
