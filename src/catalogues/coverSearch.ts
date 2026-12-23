import { dimensions, pixels, readImage, type Image } from '../domain/image';
import type { Isbn } from '../domain/isbn';
import { SourceError, type Http, type Log } from './http';
import type { Placeholders } from './placeholders';
import type { CoverSource } from './source';

/** An image and the name of the source it came from. */
export interface Cover {
  readonly source: string;
  readonly image: Image;
}

/** Asks every source for its cover and picks the highest-quality one. */
export class CoverSearch {
  constructor(
    private readonly sources: readonly CoverSource[],
    private readonly http: Http,
    private readonly placeholders: Pick<Placeholders, 'includes'>,
    private readonly log: Log,
  ) {}

  /**
   * The cover with the most pixels, or null when no source has one. Between
   * covers of equal size the earlier source wins, so list sources in order
   * of preference. (File size is no tie-breaker: measured against a
   * publisher's master, the larger of two same-sized JPEGs was no closer.)
   */
  async best(isbn: Isbn): Promise<Cover | null> {
    const covers = await Promise.all(this.sources.map((source) => this.coverFrom(source, isbn)));
    return covers.reduce<Cover | null>((best, cover) => larger(best, cover), null);
  }

  private async coverFrom(source: CoverSource, isbn: Isbn): Promise<Cover | null> {
    try {
      const url = await source.coverUrl(isbn);
      const image = url === null ? null : await this.imageAt(url);
      if (!image) return this.miss(source, 'no cover');

      this.log(`${source.name}: ${dimensions(image)}`);
      return { source: source.name, image };
    } catch (error) {
      if (!(error instanceof SourceError)) throw error;
      return this.miss(source, `failed (${error.message})`);
    }
  }

  private async imageAt(url: string): Promise<Image | null> {
    const body = await this.http.get(url);
    const image = body && readImage(body);
    if (!image || (await this.placeholders.includes(image))) return null;
    return image;
  }

  private miss(source: CoverSource, reason: string): null {
    this.log(`${source.name}: ${reason}`);
    return null;
  }
}

/** The cover with more pixels; the one already held wins a tie. */
function larger(best: Cover | null, cover: Cover | null): Cover | null {
  if (!cover) return best;
  return best && pixels(best.image) >= pixels(cover.image) ? best : cover;
}
