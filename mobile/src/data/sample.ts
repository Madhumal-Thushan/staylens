// Every place and review here is invented.
import { Answer, AskKey, FeatureKey, Place, Review, Verdict } from '../domain/types';
import { StayData } from './source';

const places: Place[] = [
  { id: 'misty', name: 'Misty Ridge Villa', typeLabel: 'Villa', googleTypes: ['villa'], area: 'Ella', googleRating: 4.8, googleRatingCount: 1240, distanceKm: 1.2, tint: '#7FA593', location: { lat: 6.875, lng: 81.047 } },
  { id: 'tea', name: 'Tea Garden Cabanas', typeLabel: 'Cabana', googleTypes: ['cabana'], area: 'Ella', googleRating: 4.5, googleRatingCount: 386, distanceKm: 2.8, tint: '#9C8B6E', location: { lat: 6.862, lng: 81.03 } },
  { id: 'little', name: 'Little Rock Guest House', typeLabel: 'Guest house', googleTypes: ['guest_house'], area: 'Ella', googleRating: 4.2, googleRatingCount: 97, distanceKm: 3.4, tint: '#6F8AA0', location: { lat: 6.855, lng: 81.062 } },
  { id: 'palm', name: 'Palm Cove Cabanas', typeLabel: 'Cabana', googleTypes: ['cabana'], area: 'Mirissa', googleRating: 4.7, googleRatingCount: 512, distanceKm: 0.6, tint: '#6F8AA0', location: { lat: 5.946, lng: 80.458 } },
  { id: 'blue', name: 'Blue Horizon Villa', typeLabel: 'Villa', googleTypes: ['villa'], area: 'Mirissa', googleRating: 4.6, googleRatingCount: 208, distanceKm: 1.1, tint: '#7FA593', location: { lat: 5.95, lng: 80.47 } },
  { id: 'harbour', name: 'Harbour Lantern Hotel', typeLabel: 'Hotel', googleTypes: ['hotel'], area: 'Galle', googleRating: 4.3, googleRatingCount: 874, distanceKm: 6.5, tint: '#8C7F99', location: { lat: 6.031, lng: 80.217 } },
];

type Answers = Partial<Record<FeatureKey, Answer>>;
type Mentions = Partial<Record<AskKey, boolean>>;

const review = (id: string, placeId: string, stars: number, text: string, answers: Answers, mentions: Mentions): Review => ({
  id, placeId, userId: `sample-${id}`, author: `Sample guest ${id.slice(-1).toUpperCase()}`, stars, text, answers, mentions,
});

const reviews: Review[] = [
  review('misty-a', 'misty', 5, 'Clouds below the balcony in the morning. Room was spotless and breakfast was great.', { pool: 'yes', breakfast: 'yes', entirePlace: 'yes' }, { clean: true, breakfast: true, quiet: true }),
  review('misty-b', 'misty', 4, 'Beautiful and very quiet, but the road up is steep and Wi-Fi drops after eight.', { wifi: 'no', parking: 'yes', entirePlace: 'yes' }, { quiet: true, wifi: false }),
  review('misty-c', 'misty', 5, 'Easy walk to the station and cafes. Small shared pool, clean and peaceful.', { pool: 'yes' }, { pool: true, clean: true, quiet: true }),
  review('tea-a', 'tea', 5, 'Cabanas sit right in the tea fields. Very quiet and the breakfast was generous.', { breakfast: 'yes', entirePlace: 'yes' }, { quiet: true, breakfast: true }),
  review('tea-b', 'tea', 4, 'Lovely setting and clean rooms, though there is no pool despite the photos.', { pool: 'no' }, { clean: true, pool: false }),
  review('tea-c', 'tea', 4, 'Peaceful nights. Parking is tight but the owners helped us with the bags.', { parking: 'no' }, { quiet: true, parking: false }),
  review('little-a', 'little', 4, 'Simple private room, friendly family and a good breakfast on the terrace.', { breakfast: 'yes', entirePlace: 'no' }, { breakfast: true }),
  review('palm-a', 'palm', 5, 'Private plunge pool with a sea view from the bed. Quiet, set back from the road.', { pool: 'yes', entirePlace: 'yes' }, { pool: true, seaView: true, quiet: true }),
  review('palm-b', 'palm', 5, 'Beach is a short walk. Pool was clean and the ocean view is real.', { pool: 'yes', wifi: 'yes' }, { pool: true, seaView: true, beach: true, clean: true }),
  review('palm-c', 'palm', 4, 'Great pool and breakfast, very calm at night. Bathroom could be newer.', { pool: 'yes', breakfast: 'yes' }, { pool: true, breakfast: true, quiet: true }),
  review('blue-a', 'blue', 4, 'Terrace looks straight over the sea. Traffic noise is noticeable at night.', { pool: 'yes', entirePlace: 'yes' }, { seaView: true, pool: true, quiet: false }),
  review('blue-b', 'blue', 4, 'Nice private pool and ten minutes to the beach, but the road is loud.', { pool: 'yes', parking: 'yes' }, { pool: true, beach: true, quiet: false }),
  review('blue-c', 'blue', 5, 'Clean villa with a lovely sea view. We cooked and swam all week.', { wifi: 'yes' }, { clean: true, seaView: true }),
];

const verdicts: Record<string, Verdict> = {
  misty: { location: 4.9, room: 4.6, facilities: 3.8, summary: 'Quiet hillside stay within walking distance of town. Rooms are spotless; evening Wi-Fi is weak.', pros: ['Mountain views', 'Very clean rooms', 'Good breakfast'], cons: ['Steep access road', 'Weak evening Wi-Fi', 'Small pool'] },
  tea: { location: 4.7, room: 4.1, facilities: null, summary: 'Peaceful cabanas among tea fields with a generous breakfast. No pool.', pros: ['Very quiet', 'Generous breakfast'], cons: ['No pool', 'Tight parking'] },
  palm: { location: 4.8, room: 4.3, facilities: 4.7, summary: 'Private plunge pool and sea view, calm at night, short walk to the beach.', pros: ['Private pool', 'Sea view', 'Calm nights'], cons: ['Older bathroom'] },
  blue: { location: 3.8, room: 4.5, facilities: 4.4, summary: 'Sea-view villa with a private pool. Road noise is the main complaint.', pros: ['Sea view', 'Private pool'], cons: ['Road noise'] },
};

const find = (id: string) => places.find((p) => p.id === id) ?? null;

export const sampleData: StayData = {
  kind: 'sample',
  search: async ({ query, types }) => {
    const q = query.trim().toLowerCase();
    return places.filter(
      (p) =>
        (!q || `${p.name} ${p.area} ${p.typeLabel}`.toLowerCase().includes(q)) &&
        (!types.length || types.some((t) => t === p.typeLabel)),
    );
  },
  summary: async (id) => find(id),
  details: async (id) => {
    const place = find(id);
    return place && {
      place,
      photo: null,
      mapsUri: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${place.name} ${place.area}`)}`,
      googleReviews: [
        { author: 'Sample Google reviewer', authorUri: null, avatarUri: null, stars: 5, text: 'Placeholder for a review shown from Google in the live app.', when: '', uri: null },
      ],
    };
  },
  reviews: () => reviews,
  verdict: (placeId) => verdicts[placeId],
};
