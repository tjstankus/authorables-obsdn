import { ascii, bigEndian, startsWith } from './binary';
import { sizeOf, type ImageFormat, type Size } from './imageFormat';

const SIGNATURE = [0x89, ...ascii('PNG\r\n'), 0x1a, ...ascii('\n')];
const HEADER_CHUNK = ascii('IHDR');
/** After the signature: the chunk's length (4), then its name. */
const NAME_OFFSET = SIGNATURE.length + 4;
const WIDTH_OFFSET = NAME_OFFSET + HEADER_CHUNK.length;

/**
 * A PNG opens with a fixed signature followed by the IHDR chunk:
 * length (4), "IHDR" (4), width (4), height (4).
 */
function size(bytes: Uint8Array): Size | null {
  if (!startsWith(bytes, SIGNATURE)) return null;
  if (!startsWith(bytes.subarray(NAME_OFFSET), HEADER_CHUNK)) return null;

  return sizeOf(bigEndian(bytes, WIDTH_OFFSET, 4), bigEndian(bytes, WIDTH_OFFSET + 4, 4));
}

export const png: ImageFormat = { extension: 'png', size };
