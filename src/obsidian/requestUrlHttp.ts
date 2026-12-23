import { requestUrl } from 'obsidian';
import { SourceError, type Http } from '../catalogues/http';

/**
 * The network, through Obsidian's own request function: it is not subject to
 * CORS and is the same call on desktop and on the phone.
 */
export const requestUrlHttp: Http = {
  async get(url) {
    try {
      const response = await requestUrl({ url, throw: false });
      return response.status === 200 ? response.arrayBuffer : null;
    } catch (error) {
      throw new SourceError(error instanceof Error ? error.message : String(error));
    }
  },
};
