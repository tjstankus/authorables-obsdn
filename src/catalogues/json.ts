import { SourceError } from './http';

/** A JSON object whose shape is not yet known. */
export type Json = Readonly<Record<string, unknown>>;

function isObject(value: unknown): value is Json {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

/**
 * The JSON object a source answered with. An absent body (the source had no
 * answer) reads as an empty object, so callers can dig into the result
 * without checking for it first.
 */
export function readJson(body: ArrayBuffer | null): Json {
  if (body === null) return {};

  try {
    return object(JSON.parse(new TextDecoder().decode(body)));
  } catch {
    throw new SourceError('answered with unreadable JSON');
  }
}

/** The value as an object; anything else is an empty one. */
export function object(value: unknown): Json {
  return isObject(value) ? value : {};
}

/** The value as a list; anything else is an empty one. */
export function list(value: unknown): readonly unknown[] {
  return Array.isArray(value) ? value : [];
}

/** The value as text; anything else, or blank text, is null. */
export function text(value: unknown): string | null {
  return typeof value === 'string' && value.trim() !== '' ? value.trim() : null;
}
