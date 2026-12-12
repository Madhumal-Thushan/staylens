export type StayType = 'Hotel' | 'Villa' | 'Cabana' | 'Guest house';
export type FeatureKey = 'pool' | 'breakfast' | 'parking' | 'wifi' | 'entirePlace';
export type Answer = 'yes' | 'no';
export type AskKey = 'pool' | 'seaView' | 'quiet' | 'beach' | 'breakfast' | 'clean' | 'wifi' | 'parking';

export interface LatLng {
  lat: number;
  lng: number;
}

/** What Google supplies about a place. None of it may reach a model or be stored. */
export interface Place {
  id: string;
  name: string;
  typeLabel: string;
  googleTypes: string[];
  area: string;
  googleRating: number | null;
  googleRatingCount: number;
  location: LatLng;
  distanceKm: number | null;
  tint: string;
}

/** A review written in StayLens. */
export interface Review {
  id: string;
  placeId: string;
  userId: string;
  author: string;
  stars: number;
  text: string;
  answers: Partial<Record<FeatureKey, Answer>>;
  /** Sample stand-in for what the model reads out of the text. */
  mentions?: Partial<Record<AskKey, boolean>>;
}

export interface GoogleReview {
  author: string;
  authorUri: string | null;
  avatarUri: string | null;
  stars: number;
  text: string;
  when: string;
  uri: string | null;
}

export interface PlaceDetails {
  place: Place;
  googleReviews: GoogleReview[];
  photo: { uri: string; author: string; authorUri: string | null } | null;
  mapsUri: string;
}

export interface SearchParams {
  query: string;
  types: StayType[];
  near: LatLng | null;
  radiusKm: number;
}

export interface Verdict {
  location: number | null;
  room: number | null;
  facilities: number | null;
  summary: string;
  pros: string[];
  cons: string[];
}

export type MinRating = 0 | 4 | 4.5;
export type StayAs = 'Any' | 'Entire place' | 'Private room';
export type MustHave = Exclude<FeatureKey, 'entirePlace'>;

export interface Filters {
  types: StayType[];
  stayAs: StayAs;
  musts: MustHave[];
  minRating: MinRating;
  maxKm: 2 | 5 | 10 | 20;
  sort: 'rating' | 'distance';
}

export const defaultFilters: Filters = {
  types: [],
  stayAs: 'Any',
  musts: [],
  minRating: 0,
  maxKm: 20,
  sort: 'rating',
};
