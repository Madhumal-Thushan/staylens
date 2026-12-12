// Turns app requests into Places API (New) calls and back. No Deno APIs here.
import type { LatLng, Place, PlaceDetails, SearchParams, StayType } from '../../../mobile/src/domain/types.ts';

const stayTypes: StayType[] = ['Hotel', 'Villa', 'Cabana', 'Guest house'];

const lodging = [
  'bed_and_breakfast', 'budget_japanese_inn', 'campground', 'camping_cabin', 'cottage', 'extended_stay_hotel',
  'farmstay', 'guest_house', 'hostel', 'hotel', 'inn', 'japanese_inn', 'lodging', 'motel', 'private_guest_room',
  'resort_hotel',
];
const googleTypesFor: Partial<Record<StayType, string[]>> = {
  Hotel: ['hotel', 'resort_hotel', 'motel', 'inn', 'extended_stay_hotel'],
  'Guest house': ['guest_house', 'private_guest_room', 'bed_and_breakfast'],
};
const byWord = (types: StayType[]) => types.some((t) => !googleTypesFor[t]);

export const summaryFields =
  'id,displayName,types,primaryTypeDisplayName,shortFormattedAddress,location,rating,userRatingCount';
export const detailsFields = `${summaryFields},reviews,photos,googleMapsUri`;
const searchFields = summaryFields.split(',').map((f) => `places.${f}`).join(',');

export type Request = ({ action: 'search' } & SearchParams) | { action: 'summary' | 'details'; id: string };

const isLatLng = (v: any): v is LatLng =>
  !!v && typeof v.lat === 'number' && typeof v.lng === 'number' && Math.abs(v.lat) <= 90 && Math.abs(v.lng) <= 180;

export function parseRequest(body: any): Request | null {
  if (!body || typeof body !== 'object') return null;
  if (body.action === 'summary' || body.action === 'details') {
    return typeof body.id === 'string' && /^[A-Za-z0-9_-]{5,300}$/.test(body.id) ? { action: body.action, id: body.id } : null;
  }
  if (body.action !== 'search') return null;
  const { query, types, near, radiusKm } = body;
  if (typeof query !== 'string' || query.length > 100) return null;
  if (!Array.isArray(types) || !types.every((t) => stayTypes.includes(t))) return null;
  if (near !== null && !isLatLng(near)) return null;
  if (typeof radiusKm !== 'number' || !(radiusKm >= 1 && radiusKm <= 50)) return null;
  if (!query.trim() && !near) return null;
  return { action: 'search', query: query.trim(), types, near: near && { lat: near.lat, lng: near.lng }, radiusKm };
}

export function searchCall({ query, types, near, radiusKm }: SearchParams) {
  const circle = near && { center: { latitude: near.lat, longitude: near.lng }, radius: radiusKm * 1000 };
  if (circle && !query && !byWord(types)) {
    return {
      url: 'https://places.googleapis.com/v1/places:searchNearby',
      body: { includedTypes: types.length ? types.flatMap((t) => googleTypesFor[t]!) : lodging, maxResultCount: 20, locationRestriction: { circle } },
      fieldMask: searchFields,
    };
  }
  const words = types.map((t) => t.toLowerCase()).join(' or ') || 'hotels and stays';
  return {
    url: 'https://places.googleapis.com/v1/places:searchText',
    body: { textQuery: `${words} ${query}`.trim(), pageSize: 20, ...(circle && { locationBias: { circle } }) },
    fieldMask: searchFields,
  };
}

const tints = ['#7FA593', '#9C8B6E', '#6F8AA0', '#8C7F99'];
const rad = (d: number) => (d * Math.PI) / 180;
function km(a: LatLng, b: LatLng) {
  const h = Math.sin(rad(b.lat - a.lat) / 2) ** 2 +
    Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(rad(b.lng - a.lng) / 2) ** 2;
  return Math.round(12742 * Math.asin(Math.sqrt(h)) * 10) / 10;
}

export function toPlace(g: any, near: LatLng | null): Place {
  const location = { lat: g.location?.latitude ?? 0, lng: g.location?.longitude ?? 0 };
  return {
    id: g.id,
    name: g.displayName?.text ?? 'Unnamed place',
    typeLabel: g.primaryTypeDisplayName?.text ?? 'Place to stay',
    googleTypes: g.types ?? [],
    area: g.shortFormattedAddress ?? '',
    googleRating: g.rating ?? null,
    googleRatingCount: g.userRatingCount ?? 0,
    location,
    distanceKm: near && g.location ? km(near, location) : null,
    tint: tints[[...String(g.id)].reduce((n, c) => n + c.charCodeAt(0), 0) % tints.length],
  };
}

export function toPlaces(list: any[], params: SearchParams): Place[] {
  const wanted = byWord(params.types) ? [] : params.types.flatMap((t) => googleTypesFor[t]!);
  return list
    .filter((g) => g.types?.some((t: string) => lodging.includes(t)))
    .filter((g) => !wanted.length || g.types.some((t: string) => wanted.includes(t)))
    .map((g) => toPlace(g, params.near));
}

export function toDetails(g: any, photoUri: string | null, near: LatLng | null): PlaceDetails {
  const credit = g.photos?.[0]?.authorAttributions?.[0];
  return {
    place: toPlace(g, near),
    photo: photoUri ? { uri: photoUri, author: credit?.displayName ?? 'Google Maps user', authorUri: credit?.uri ?? null } : null,
    mapsUri: g.googleMapsUri ?? `https://www.google.com/maps/search/?api=1&query=Google&query_place_id=${g.id}`,
    googleReviews: (g.reviews ?? []).map((r: any) => ({
      author: r.authorAttribution?.displayName ?? 'Google Maps user',
      authorUri: r.authorAttribution?.uri ?? null,
      avatarUri: r.authorAttribution?.photoUri ?? null,
      stars: r.rating ?? 0,
      text: r.text?.text ?? r.originalText?.text ?? '',
      when: r.relativePublishTimeDescription ?? '',
      uri: r.googleMapsUri ?? null,
    })),
  };
}
