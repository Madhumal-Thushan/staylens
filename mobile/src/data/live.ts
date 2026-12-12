import { Place, PlaceDetails, SearchParams } from '../domain/types';
import { DataError, StayData } from './source';

/** Asks our own server function, which holds the Google key. Nothing is stored. */
export function createLive(url: string, key: string, fetcher: typeof fetch = fetch): StayData {
  async function call<T>(body: object): Promise<T | null> {
    let res: Response;
    try {
      res = await fetcher(`${url.replace(/\/$/, '')}/functions/v1/places`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', apikey: key, Authorization: `Bearer ${key}` },
        body: JSON.stringify(body),
      });
    } catch {
      throw new DataError('offline');
    }
    if (res.status === 429) throw new DataError('limit');
    const data = await res.json().catch(() => null);
    // Only our own "not_found" means the place is gone; a missing function is also a 404.
    if (res.status === 404 && data?.error === 'not_found') return null;
    if (!res.ok || !data) throw new DataError('failed');
    return data as T;
  }

  return {
    kind: 'live',
    search: async (params: SearchParams) => {
      const places = await call<Place[]>({ action: 'search', ...params });
      if (!Array.isArray(places)) throw new DataError('failed');
      return places;
    },
    summary: (id) => call<Place>({ action: 'summary', id }),
    details: (id) => call<PlaceDetails>({ action: 'details', id }),
    reviews: () => [],
    verdict: () => undefined,
  };
}
