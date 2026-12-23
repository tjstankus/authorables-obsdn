import { parseIsbn, type Isbn } from '../../src/domain/isbn';

/** The ISBN a test means, which must be a valid one. */
export function isbnOf(text: string): Isbn {
  const parsed = parseIsbn(text);
  if (!parsed.ok) throw new Error(parsed.error);
  return parsed.value;
}
