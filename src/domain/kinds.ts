/**
 * What an authorable can be: the `authorable_kind` property. The one list;
 * the form offers these and nothing else.
 */
export const AUTHORABLE_KINDS = [
  'article',
  'clipping',
  'essay',
  'essay_collection',
  'nonfiction',
  'novel',
  'novella',
  'play',
  'poem',
  'short_story',
  'short_story_collection',
  'writing_craft',
] as const;

export type AuthorableKind = (typeof AUTHORABLE_KINDS)[number];
