/** How wide and tall an image is, in pixels. */
export interface Size {
  readonly width: number;
  readonly height: number;
}

/**
 * One image format. `size` is null when the bytes are not a readable image
 * of this format; readImage tries the formats in turn.
 */
export interface ImageFormat {
  /** What its files end in, without the dot. */
  readonly extension: string;
  size(bytes: Uint8Array): Size | null;
}

/** A size, when both of its sides could be read. */
export function sizeOf(width: number | null, height: number | null): Size | null {
  return width === null || height === null ? null : { width, height };
}
