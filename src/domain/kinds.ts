/**
 * What an authorable can be (the `authorable_kind` property), for a vault
 * that has not chosen its own kinds. The form offers a vault's kinds, in the
 * order they are listed.
 */
export const DEFAULT_AUTHORABLE_KINDS: readonly string[] = [
  'article',
  'autobiography',
  'biography',
  'clipping',
  'essay',
  'essay_collection',
  'memoir',
  'nonfiction',
  'novel',
  'novella',
  'play',
  'poem',
  'short_story',
  'short_story_collection',
  'writing_craft',
];

/** A list as a vault stored it, or as someone typed it: one entry per line, or comma-separated. */
function entries(stored: unknown): readonly unknown[] {
  if (typeof stored === 'string') return stored.split(/[\n,]/);
  return Array.isArray(stored) ? stored : [];
}

/**
 * A vault's kinds, from what it stored or what someone typed: trimmed,
 * without blanks or repeats, in the order given. The defaults when that
 * leaves none.
 */
export function readKinds(stored: unknown): readonly string[] {
  const kinds = entries(stored)
    .filter((entry) => typeof entry === 'string')
    .map((kind) => kind.trim())
    .filter((kind) => kind !== '');
  return kinds.length > 0 ? [...new Set(kinds)] : DEFAULT_AUTHORABLE_KINDS;
}
