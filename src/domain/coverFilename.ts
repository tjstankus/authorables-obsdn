import { dasherize } from './slug';

const UNTITLED = 'untitled';

/**
 * Names a cover file: <title-dasherized>_<isbn>.<extension>. A missing title,
 * or one with nothing to dasherize, becomes "untitled".
 */
export function coverFilename(title: string | null, isbn: string, extension: string): string {
  const slug = dasherize(title ?? '') || UNTITLED;
  return `${slug}_${isbn}.${extension}`;
}
