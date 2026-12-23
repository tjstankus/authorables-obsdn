import { gif } from './gif';
import type { ImageFormat, Size } from './imageFormat';
import { jpeg } from './jpeg';
import { png } from './png';

const FORMATS: readonly ImageFormat[] = [jpeg, png, gif];

/** Downloaded image bytes together with what could be read from them. */
export interface Image extends Size {
  readonly bytes: ArrayBuffer;
  /** What a file of it ends in, without the dot. */
  readonly extension: string;
}

/** An Image, or null when the bytes are not in a format that can be measured. */
export function readImage(bytes: ArrayBuffer): Image | null {
  const view = new Uint8Array(bytes);
  for (const format of FORMATS) {
    const size = format.size(view);
    if (size) return { bytes, extension: format.extension, ...size };
  }
  return null;
}

/** The image's area. */
export function pixels(image: Size): number {
  return image.width * image.height;
}

/** The size as it reads: width by height. */
export function dimensions(image: Size): string {
  return `${String(image.width)}x${String(image.height)}`;
}
