import type { CoverSource } from '../source';

/**
 * Amazon's image server, which files book covers under the ISBN-10.
 * "_SCRM_" asks for the unscaled original.
 */
export const amazon: CoverSource = {
  name: 'Amazon',
  coverUrl: (isbn) =>
    Promise.resolve(
      isbn.isbn10 === null
        ? null
        : `https://m.media-amazon.com/images/P/${isbn.isbn10}.01._SCRM_.jpg`,
    ),
};
