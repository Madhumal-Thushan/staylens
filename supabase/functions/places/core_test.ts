import { assert, assertEquals } from 'jsr:@std/assert@1';
import { detailsFields, parseRequest, searchCall, summaryFields, toDetails, toPlace, toPlaces } from './core.ts';

const search = { action: 'search', query: 'Ella', types: [], near: null, radiusKm: 5 };
const near = { lat: 6.87, lng: 81.04 };
const google = { id: 'ChIJabc123', displayName: { text: 'Lodge' }, types: ['lodging'], location: { latitude: 6.87, longitude: 81.04 } };

Deno.test('bad bodies are rejected', () => {
  for (const body of [
    null, 'x', { action: 'delete' },
    { ...search, query: 'a'.repeat(101) },
    { ...search, radiusKm: 0 }, { ...search, radiusKm: 51 },
    { ...search, types: ['Castle'] },
    { ...search, near: { lat: 100, lng: 0 } },
    { ...search, query: '', near: null },
    { action: 'details', id: 'places/abc' }, { action: 'summary' },
  ]) assertEquals(parseRequest(body), null, JSON.stringify(body));
  assert(parseRequest(search));
  assert(parseRequest({ action: 'details', id: 'ChIJabc_-123' }));
});

Deno.test('nearby is used only for a location with nothing typed', () => {
  const base = { query: '', types: [], near, radiusKm: 50 };
  const nearby = searchCall(base);
  assert(nearby.url.endsWith(':searchNearby'));
  assertEquals((nearby.body as any).locationRestriction.circle.radius, 50000);
  const text = searchCall({ ...base, query: 'Ella' });
  assert(text.url.endsWith(':searchText'));
  assertEquals((text.body as any).textQuery, 'hotels and stays Ella');
  // Google has no villa type, so the word goes into the search.
  const villa = searchCall({ ...base, types: ['Villa', 'Cabana'] });
  assert(villa.url.endsWith(':searchText'));
  assertEquals((villa.body as any).textQuery, 'villa or cabana');
});

Deno.test('field masks stay on their billing tiers', () => {
  assert(!searchCall({ query: 'Ella', types: [], near: null, radiusKm: 5 }).fieldMask.includes('reviews'));
  assert(!summaryFields.includes('reviews') && !summaryFields.includes('photos'));
  assert(detailsFields.includes('reviews') && detailsFields.includes('photos'));
});

Deno.test('missing values become null, not blanks', () => {
  const p = toPlace(google, null);
  assertEquals([p.googleRating, p.googleRatingCount, p.distanceKm, p.typeLabel], [null, 0, null, 'Place to stay']);
  assertEquals(toPlace(google, near).distanceKm, 0);
  const d = toDetails(google, null, null);
  assertEquals([d.photo, d.googleReviews], [null, []]);
  assert(d.mapsUri.includes('ChIJabc123'));
});

Deno.test('results keep lodging only, and honour Hotel or Guest house', () => {
  const cafe = { ...google, id: 'cafe0', types: ['cafe'] };
  const hotel = { ...google, id: 'hotel', types: ['hotel', 'lodging'] };
  const ids = (types: string[]) => toPlaces([google, cafe, hotel], { query: 'x', types, near: null, radiusKm: 5 } as any).map((p) => p.id);
  assertEquals(ids([]), ['ChIJabc123', 'hotel']);
  assertEquals(ids(['Hotel']), ['hotel']);
  assertEquals(ids(['Villa']), ['ChIJabc123', 'hotel']);
});
