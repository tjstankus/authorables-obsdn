import { safeNoteName } from './names';

/**
 * "Brian Dillon, Jane Doe" -> ["Brian Dillon", "Jane Doe"]: each name once,
 * safe to use as a note name, in the order given.
 */
export function parseAuthors(input: string): string[] {
  return [...new Set(input.split(',').map(safeNoteName).filter(Boolean))];
}

/**
 * A full name split at its last space: everything before is the first name.
 * "Brian Dillon" -> Brian / Dillon; a single name is a first name only.
 */
export function splitName(name: string): { firstName: string; lastName: string } {
  const words = name.trim().split(/\s+/).filter(Boolean);
  const lastName = words.length > 1 ? (words.pop() ?? '') : '';
  return { firstName: words.join(' '), lastName };
}
