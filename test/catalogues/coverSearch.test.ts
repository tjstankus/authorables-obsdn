import { beforeEach, describe, expect, it } from 'vitest';
import { CoverSearch } from '../../src/catalogues/coverSearch';
import { sha256 } from '../../src/catalogues/digest';
import type { Http } from '../../src/catalogues/http';
import { Placeholders } from '../../src/catalogues/placeholders';
import type { CoverSource } from '../../src/catalogues/source';
import { dimensions } from '../../src/domain/image';
import { concat, utf8 } from '../fakes/bytes';
import { FakeHttp, unreachableHttp } from '../fakes/fakeHttp';
import { BrokenSource, FakeSource, FaultySource } from '../fakes/fakeSources';
import { jpeg, png } from '../fakes/sampleImages';
import { isbnOf } from '../fakes/isbnOf';

const ISBN = isbnOf('9780834821132');

/** A source whose cover is at the address named after it. */
function source(name: string): FakeSource {
  return new FakeSource(name, { coverUrl: name });
}

describe('CoverSearch', () => {
  let log: string[];

  beforeEach(() => {
    log = [];
  });

  function search(
    sources: readonly CoverSource[],
    http: Http,
    placeholders = new Placeholders([]),
  ): CoverSearch {
    return new CoverSearch(sources, http, placeholders, (line) => log.push(line));
  }

  it('picks the cover with the most pixels', async () => {
    const http = new FakeHttp({ Small: jpeg(335, 500), Large: png(1400, 2164) });

    const best = await search([source('Small'), source('Large')], http).best(ISBN);

    expect(best?.source).toBe('Large');
    expect(best && dimensions(best.image)).toBe('1400x2164');
  });

  it('lets the earlier source win between covers of equal size', async () => {
    const http = new FakeHttp({
      First: jpeg(100, 100),
      Second: jpeg(1400, 2164),
      Third: concat(new Uint8Array(jpeg(1400, 2164)), new Uint8Array(utf8('a bigger file'))),
    });

    const best = await search(['First', 'Second', 'Third'].map(source), http).best(ISBN);

    expect(best?.source).toBe('Second');
  });

  it('has no best cover when no source has one', async () => {
    expect(await search([source('Empty')], new FakeHttp()).best(ISBN)).toBeNull();
    expect(await search([], new FakeHttp()).best(ISBN)).toBeNull();
  });

  it('does not fetch from a source with no address for the book', async () => {
    const http = new FakeHttp();

    expect(await search([new FakeSource('Amazon')], http).best(ISBN)).toBeNull();
    expect(http.requested).toEqual([]);
    expect(log).toEqual(['Amazon: no cover']);
  });

  it('takes an answer that is not an image as no cover', async () => {
    const http = new FakeHttp({ Web: utf8('<html>Sign in to continue</html>') });

    expect(await search([source('Web')], http).best(ISBN)).toBeNull();
  });

  it('takes a placeholder as no cover', async () => {
    const standIn = jpeg(297, 449);
    const placeholders = new Placeholders([await sha256(standIn)]);
    const http = new FakeHttp({ Publisher: standIn, Library: jpeg(200, 300) });

    const best = await search([source('Publisher'), source('Library')], http, placeholders).best(ISBN);

    expect(best?.source).toBe('Library');
    expect(log).toContain('Publisher: no cover');
  });

  it('carries on past a source that cannot be reached', async () => {
    const http = new FakeHttp({ Steady: jpeg(600, 900) });

    const best = await search([new BrokenSource('Flaky'), source('Steady')], http).best(ISBN);

    expect(best?.source).toBe('Steady');
    expect(log).toContain('Flaky: failed (timed out)');
  });

  it('finds no cover when the network is down', async () => {
    expect(await search([source('Any')], unreachableHttp).best(ISBN)).toBeNull();
    expect(log).toEqual(['Any: failed (connection refused)']);
  });

  it('does not hide a bug in a source', async () => {
    const searching = search([new FaultySource('Buggy')], new FakeHttp()).best(ISBN);

    await expect(searching).rejects.toThrow(TypeError);
  });

  it('logs what each source offered', async () => {
    const http = new FakeHttp({ Small: jpeg(335, 500) });

    await search([source('Small'), source('Missing')], http).best(ISBN);

    expect([...log].sort()).toEqual(['Missing: no cover', 'Small: 335x500']);
  });
});
