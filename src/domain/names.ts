/** Words that stay lowercase in title case unless they start or end a title. */
const SMALL_WORDS: ReadonlySet<string> = new Set([
  'a', 'an', 'and', 'as', 'at', 'but', 'by', 'for', 'in', 'nor', 'of',
  'on', 'or', 'per', 'so', 'the', 'to', 'up', 'via', 'vs', 'yet',
]);

/** Characters that can't appear in an Obsidian note name. */
const UNSAFE_NOTE_CHARACTERS = /[\\/:*?"<>|#^[\]]/g;

/** One word, or one piece of a hyphenated word. */
function casePart(part: string, forceCapital: boolean): string {
  const bare = part.toLowerCase().replace(/[^\p{L}]/gu, '');
  if (!forceCapital && SMALL_WORDS.has(bare)) return part.toLowerCase();
  return part.replace(/\p{L}/u, (letter) => letter.toUpperCase());
}

/**
 * Standard title case. Small words stay lowercase except as the first word,
 * the last word, or the word after a colon. Other words get a capital first
 * letter and keep the rest as typed, so "NYRB" and "McCarthy" survive. Each
 * part of a hyphenated word follows the same rule.
 */
export function titleCase(title: string): string {
  const words = title.trim().split(/\s+/).filter(Boolean);
  return words
    .map((word, index) => {
      const startsPhrase = index === 0 || (words[index - 1] ?? '').endsWith(':');
      const endsTitle = index === words.length - 1;
      return word
        .split('-')
        .map((part, piece) => casePart(part, (startsPhrase && piece === 0) || endsTitle))
        .join('-');
    })
    .join(' ');
}

/** The name without the characters Obsidian doesn't allow in note names. */
export function safeNoteName(name: string): string {
  return name.replace(UNSAFE_NOTE_CHARACTERS, '').replace(/\s+/g, ' ').trim();
}
