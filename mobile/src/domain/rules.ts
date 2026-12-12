import { AskKey, FeatureKey, Filters, Place, Review, Verdict } from './types';

export const MIN_REVIEWS = 3;
export const MIN_TEXT = 20;

export const visibleReviews = (reviews: Review[], placeId: string, reported: string[]): Review[] =>
  reviews.filter((r) => r.placeId === placeId && !reported.includes(r.id));

export type VerdictState =
  | { kind: 'few'; count: number }
  | { kind: 'pending' }
  | { kind: 'ready'; verdict: Verdict; count: number };

export function verdictFor(verdict: Verdict | undefined, visible: Review[]): VerdictState {
  if (visible.length < MIN_REVIEWS) return { kind: 'few', count: visible.length };
  return verdict ? { kind: 'ready', verdict, count: visible.length } : { kind: 'pending' };
}

export function featureOf(visible: Review[], key: FeatureKey): 'yes' | 'no' | 'unknown' {
  const balance = visible.reduce((n, r) => n + (r.answers[key] === 'yes' ? 1 : r.answers[key] === 'no' ? -1 : 0), 0);
  return balance > 0 ? 'yes' : balance < 0 ? 'no' : 'unknown';
}

export interface Result {
  place: Place;
  unknown: FeatureKey[];
}

export function applyFilters(
  places: Place[],
  reviews: Review[],
  reported: string[],
  filters: Filters,
  query: string,
): Result[] {
  const q = query.trim().toLowerCase();
  const results: Result[] = [];
  for (const place of places) {
    if (q && !`${place.name} ${place.area} ${place.type}`.toLowerCase().includes(q)) continue;
    if (filters.types.length && !filters.types.includes(place.type)) continue;
    if (place.googleRating < filters.minRating || place.distanceKm > filters.maxKm) continue;

    const visible = visibleReviews(reviews, place.id, reported);
    const unknown: FeatureKey[] = [];
    let excluded = false;
    const need = (key: FeatureKey, wanted: 'yes' | 'no') => {
      const got = featureOf(visible, key);
      if (got === 'unknown') unknown.push(key);
      else if (got !== wanted) excluded = true;
    };
    filters.musts.forEach((key) => need(key, 'yes'));
    if (filters.stayAs !== 'Any') need('entirePlace', filters.stayAs === 'Entire place' ? 'yes' : 'no');
    if (!excluded) results.push({ place, unknown });
  }
  const bySort = (a: Result, b: Result) =>
    filters.sort === 'distance'
      ? a.place.distanceKm - b.place.distanceKm
      : b.place.googleRating - a.place.googleRating;
  return results.sort((a, b) => Number(a.unknown.length > 0) - Number(b.unknown.length > 0) || bySort(a, b));
}

export const askLabels: Record<AskKey, string> = {
  pool: 'Pool',
  seaView: 'Sea view',
  quiet: 'Quiet',
  beach: 'Near the beach',
  breakfast: 'Breakfast',
  clean: 'Clean',
  wifi: 'Wi-Fi',
  parking: 'Parking',
};

const askWords: Record<AskKey, RegExp> = {
  pool: /\bpool\b/i,
  seaView: /\b(sea|ocean)[ -]?view/i,
  quiet: /\b(quiet|peaceful|no noise)\b/i,
  beach: /\bbeach\b/i,
  breakfast: /\bbreakfast\b/i,
  clean: /\bclean\b/i,
  wifi: /\bwi-?fi\b/i,
  parking: /\bparking\b/i,
};

export interface AskCheck {
  key: AskKey;
  state: 'yes' | 'no' | 'unknown';
  mentions: number;
}

export interface AskMatch {
  place: Place;
  pct: number;
  count: number;
  checks: AskCheck[];
}

/** Sample stand-in for Ask AI: keyword matching, replaced by a model in step 3. */
export function askPlaces(sentence: string, places: Place[], reviews: Review[], reported: string[]) {
  const asks = (Object.keys(askWords) as AskKey[]).filter((key) => askWords[key].test(sentence));
  const eligible = places
    .map((place) => ({ place, visible: visibleReviews(reviews, place.id, reported) }))
    .filter((e) => e.visible.length >= MIN_REVIEWS);
  const matches: AskMatch[] = !asks.length
    ? []
    : eligible
        .map(({ place, visible }) => {
          const checks: AskCheck[] = asks.map((key) => {
            const good = visible.filter((r) => r.mentions?.[key] === true).length;
            const bad = visible.filter((r) => r.mentions?.[key] === false).length;
            const state = good > bad ? 'yes' : bad > good ? 'no' : 'unknown';
            return { key, state, mentions: state === 'no' ? bad : good };
          });
          const pct = Math.round((checks.filter((c) => c.state === 'yes').length / asks.length) * 100);
          return { place, pct, count: visible.length, checks };
        })
        .sort((a, b) => b.pct - a.pct);
  return { asks, checked: eligible.length, matches };
}

export function validateReview(draft: { stars: number; text: string }): string | null {
  if (draft.stars < 1) return 'Choose a star rating.';
  if (draft.text.trim().length < MIN_TEXT) return `Write at least ${MIN_TEXT} characters about your stay.`;
  return null;
}
