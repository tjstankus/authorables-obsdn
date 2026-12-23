/** Test helpers for making the byte buffers the catalogues answer with. */

/** One buffer holding the given runs of bytes, end to end. */
export function concat(...parts: readonly (readonly number[] | Uint8Array)[]): ArrayBuffer {
  return new Uint8Array(parts.flatMap((part) => [...part])).buffer;
}

/** Text as the bytes a server would send. */
export function utf8(text: string): ArrayBuffer {
  return concat(new TextEncoder().encode(text));
}

/** The first `length` bytes of a buffer. */
export function truncate(bytes: ArrayBuffer, length: number): ArrayBuffer {
  return bytes.slice(0, length);
}
