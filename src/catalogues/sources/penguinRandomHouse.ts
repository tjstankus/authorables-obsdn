import type { CoverSource } from '../source';

/**
 * Publisher originals for everything Penguin Random House publishes or
 * distributes. The "d" rendition is the full-size JPEG.
 */
export const penguinRandomHouse: CoverSource = {
  name: 'Penguin Random House',
  coverUrl: (isbn) =>
    Promise.resolve(`https://images.penguinrandomhouse.com/cover/d/${isbn.isbn13}`),
};
