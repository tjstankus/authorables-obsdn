/**
 * The form an authorable is owned or read in: the `authorable_format`
 * property. The one list; the form offers these and nothing else.
 */
export const AUTHORABLE_FORMATS = ['kindle', 'ebook', 'paperback', 'hardcover'] as const;

export type AuthorableFormat = (typeof AUTHORABLE_FORMATS)[number];
