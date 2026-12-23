/** Reads the unsigned integers found in binary file headers. */

/** Whether `length` bytes can be read at `offset`. */
function has(bytes: Uint8Array, offset: number, length: number): boolean {
  return offset >= 0 && offset + length <= bytes.length;
}

/** `length` bytes at `offset`, most significant first; null past the end. */
export function bigEndian(bytes: Uint8Array, offset: number, length: number): number | null {
  if (!has(bytes, offset, length)) return null;
  return bytes.subarray(offset, offset + length).reduce((value, byte) => value * 256 + byte, 0);
}

/** `length` bytes at `offset`, least significant first; null past the end. */
export function littleEndian(bytes: Uint8Array, offset: number, length: number): number | null {
  if (!has(bytes, offset, length)) return null;
  return bytes.subarray(offset, offset + length).reduceRight((value, byte) => value * 256 + byte, 0);
}

/** Whether `bytes` begins with `signature`. */
export function startsWith(bytes: Uint8Array, signature: readonly number[]): boolean {
  return signature.every((byte, index) => bytes[index] === byte);
}

/** The character codes of an ASCII string, for signatures. */
export function ascii(text: string): number[] {
  return Array.from(text, (character) => character.charCodeAt(0));
}
