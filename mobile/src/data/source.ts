import { GoogleReview, Place, Review, Verdict } from '../domain/types';

/** What the screens read. Step 2 adds a live version of this. */
export interface StayData {
  places(): Place[];
  reviews(): Review[];
  googleReviews(placeId: string): GoogleReview[];
  verdict(placeId: string): Verdict | undefined;
}
