import { applyFilters, askPlaces, featureOf, validateReview, verdictFor, visibleReviews } from '../src/domain/rules';
import { defaultFilters, Place, Review } from '../src/domain/types';

const place = (id: string, over: Partial<Place> = {}): Place => ({
  id, name: `Place ${id}`, typeLabel: 'Villa', googleTypes: [], area: 'Ella', googleRating: 4.5, googleRatingCount: 10,
  distanceKm: 1, tint: '#000000', location: { lat: 0, lng: 0 }, ...over,
});
const review = (id: string, placeId: string, over: Partial<Review> = {}): Review => ({
  id, placeId, userId: id, author: id, stars: 5, text: 'A long enough review text here.', answers: {}, ...over,
});
const verdict = { location: 4, room: 4, facilities: null, summary: 's', pros: [], cons: [] };
const three = (placeId: string, over: Partial<Review> = {}) =>
  ['a', 'b', 'c'].map((n) => review(placeId + n, placeId, over));

describe('verdict threshold', () => {
  it('needs 3 visible reviews', () => {
    const two = three('p').slice(0, 2);
    expect(verdictFor(verdict, two)).toEqual({ kind: 'few', count: 2 });
    expect(verdictFor(verdict, three('p'))).toEqual({ kind: 'ready', verdict, count: 3 });
    expect(verdictFor(undefined, three('p'))).toEqual({ kind: 'pending' });
  });
  it('disappears when a report hides a review', () => {
    const visible = visibleReviews(three('p'), 'p', ['pa']);
    expect(verdictFor(verdict, visible)).toEqual({ kind: 'few', count: 2 });
  });
});

describe('features', () => {
  it('takes the majority and treats ties and silence as unknown', () => {
    const yes = review('1', 'p', { answers: { pool: 'yes' } });
    const no = review('2', 'p', { answers: { pool: 'no' } });
    expect(featureOf([yes], 'pool')).toBe('yes');
    expect(featureOf([yes, no], 'pool')).toBe('unknown');
    expect(featureOf([], 'pool')).toBe('unknown');
  });
});

describe('filtering', () => {
  const places = [place('unknown', { googleRating: 4.9 }), place('yes'), place('no')];
  const reviews = [
    review('1', 'yes', { answers: { pool: 'yes' } }),
    review('2', 'no', { answers: { pool: 'no' } }),
  ];
  it('drops "no", keeps unknown last and names what is unknown', () => {
    const out = applyFilters(places, reviews, [], { ...defaultFilters, musts: ['pool'] });
    expect(out.map((r) => [r.place.id, r.unknown])).toEqual([['yes', []], ['unknown', ['pool']]]);
  });
  it('applies rating, distance and sort', () => {
    const list = [place('far', { distanceKm: 9 }), place('near', { distanceKm: 1, googleRating: 4 })];
    const ids = (f: Partial<typeof defaultFilters>) => applyFilters(list, [], [], { ...defaultFilters, ...f }).map((r) => r.place.id);
    expect(ids({ maxKm: 5 })).toEqual(['near']);
    expect(ids({ minRating: 4.5 })).toEqual(['far']);
    expect(ids({ sort: 'distance' })).toEqual(['near', 'far']);
  });
  it('keeps unknown distance, drops unknown rating above "Any", and sorts both last', () => {
    const list = [place('blank', { distanceKm: null, googleRating: null }), place('known')];
    const ids = (f: Partial<typeof defaultFilters>) => applyFilters(list, [], [], { ...defaultFilters, ...f }).map((r) => r.place.id);
    expect(ids({ maxKm: 2 })).toEqual(['known', 'blank']);
    expect(ids({ sort: 'distance' })).toEqual(['known', 'blank']);
    expect(ids({ minRating: 4 })).toEqual(['known']);
  });
});

describe('ask', () => {
  const places = [place('good'), place('half'), place('few')];
  const reviews = [
    ...three('good', { mentions: { pool: true, quiet: true } }),
    ...three('half', { mentions: { pool: true, quiet: false } }),
    review('x', 'few', { mentions: { pool: true } }),
  ];
  it('ranks only places with 3 reviews, with evidence', () => {
    const out = askPlaces('A quiet place with a private pool', places, reviews, []);
    expect(out.checked).toBe(2);
    expect(out.matches.map((m) => [m.place.id, m.pct])).toEqual([['good', 100], ['half', 50]]);
    expect(out.matches[1].checks.map((c) => c.state)).toEqual(['yes', 'no']);
  });
  it('recognises nothing in an unrelated sentence', () => {
    const out = askPlaces('purple elephants', places, reviews, []);
    expect(out.asks).toEqual([]);
    expect(out.matches).toEqual([]);
  });
});

describe('review validation', () => {
  it('rejects missing stars and blank or short text', () => {
    expect(validateReview({ stars: 0, text: 'A long enough review text here.' })).toMatch(/star/i);
    expect(validateReview({ stars: 4, text: '                         ' })).toMatch(/20/);
    expect(validateReview({ stars: 4, text: 'Nice' })).toMatch(/20/);
    expect(validateReview({ stars: 4, text: 'A long enough review text here.' })).toBeNull();
  });
});
