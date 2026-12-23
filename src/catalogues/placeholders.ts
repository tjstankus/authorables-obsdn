import type { Image } from '../domain/image';
import { sha256 } from './digest';

/**
 * SHA-256 of each known stand-in. When a source changes its stand-in, the new
 * one shows up as a wrong "cover": add its digest here.
 */
export const KNOWN_DIGESTS: Readonly<Record<string, string>> = {
  '90feff7dbf2b0c3fc09013279aecb50156183ab074a2f8ba99fe0021a4ab8459':
    'Penguin Random House: Cover Coming Soon',
  '3efa8c43e5b4348f303a528c81adf435f0111ea752fe9f0f6241478b60987fa6':
    'Google Books: image not available',
  cf4724b2f736ed1a0ae6bc28f1ead963d9cd2c1fd87b6ef32e7799fc1c5c8bda: 'Amazon: 1x1 transparent GIF',
};

/** Nothing with a side this short is a cover worth having. */
const MINIMUM_SIDE = 100;

/**
 * Recognises the stand-in images some sources serve, with a 200 status, for
 * books they have no cover for.
 */
export class Placeholders {
  private readonly digests: ReadonlySet<string>;

  constructor(
    digests: readonly string[] = Object.keys(KNOWN_DIGESTS),
    private readonly minimumSide: number = MINIMUM_SIDE,
  ) {
    this.digests = new Set(digests);
  }

  async includes(image: Image): Promise<boolean> {
    if (Math.min(image.width, image.height) < this.minimumSide) return true;
    return this.digests.has(await sha256(image.bytes));
  }
}
