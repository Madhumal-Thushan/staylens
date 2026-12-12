import { Place, PlaceDetails, Review, SearchParams, Verdict } from '../domain/types';

export class DataError extends Error {
  constructor(public kind: 'offline' | 'limit' | 'failed') {
    super(kind);
  }
}

/** What the screens read. `sample` needs nothing; `live` asks Google through our server. */
export interface StayData {
  kind: 'sample' | 'live';
  search(params: SearchParams): Promise<Place[]>;
  summary(id: string): Promise<Place | null>;
  details(id: string): Promise<PlaceDetails | null>;
  /** Reviews and verdicts shipped with the source. Live has none until step 3. */
  reviews(): Review[];
  verdict(placeId: string): Verdict | undefined;
}
