const ACCENTS = /\p{Mn}/gu;
const APOSTROPHES = /['’]/g;
const SEPARATORS = /[^\p{L}\p{N}]+/gu;
const OUTER_DASHES = /^-|-$/g;

/**
 * Free text as lowercase words joined by dashes.
 * "Les Misérables" -> "les-miserables"
 */
export function dasherize(text: string): string {
  return text
    .normalize('NFKD')
    .replace(ACCENTS, '')
    .replace(APOSTROPHES, '')
    .toLowerCase()
    .replace(SEPARATORS, '-')
    .replace(OUTER_DASHES, '');
}
