import { SourceError, type Http } from '../../src/catalogues/http';

/** The Http port on Node's fetch, for asking the real catalogues from a test. */
export const fetchHttp: Http = {
  async get(url) {
    try {
      const response = await fetch(url, { headers: { 'User-Agent': 'authorables-live-test' } });
      return response.status === 200 ? await response.arrayBuffer() : null;
    } catch (error) {
      throw new SourceError(String(error));
    }
  },
};
