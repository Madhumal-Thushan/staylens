import { Pressable, Text, View } from 'react-native';
import { verdictFor, visibleReviews } from '../domain/rules';
import { FeatureKey, Place } from '../domain/types';
import { useApp } from '../state/AppState';
import { s } from './components';
import { colors } from './theme';

export const featureLabels: Record<FeatureKey, string> = {
  pool: 'Pool', breakfast: 'Breakfast', parking: 'Free parking', wifi: 'Wi-Fi', entirePlace: 'Entire place',
};

export const score = (n: number | null) => (n == null ? 'Not enough info' : n.toFixed(1));

export function PlaceCard({ place, unknown = [], onPress }: { place: Place; unknown?: FeatureKey[]; onPress: () => void }) {
  const { data, reviews, reported } = useApp();
  const distance = place.distanceKm == null ? '' : ` · ${place.distanceKm} km`;
  const state = verdictFor(data.verdict(place.id), visibleReviews(reviews, place.id, reported));
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={`${place.name}, rated ${place.googleRating ?? 'not yet'}`} onPress={onPress} style={[s.card, { padding: 0, overflow: 'hidden' }]}>
      <View style={{ height: 96, backgroundColor: place.tint, padding: 10, justifyContent: 'flex-end', alignItems: 'flex-start' }}>
        <Text style={s.badge}>{place.typeLabel}{data.kind === 'sample' ? ' · Sample' : ''}</Text>
      </View>
      <View style={{ padding: 14, paddingTop: 2, gap: 6 }}>
        <View style={s.between}>
          <Text style={[s.body, { fontWeight: '600', fontSize: 16, flexShrink: 1 }]}>{place.name}</Text>
          {place.googleRating != null && <Text style={{ color: colors.star, fontWeight: '600' }}>★ {place.googleRating}</Text>}
        </View>
        <Text style={s.muted}>{place.area}{distance} · {place.googleRatingCount} Google ratings</Text>
        <View style={s.row}>
          {state.kind === 'ready' ? (
            <>
              <Text style={s.badge}>Location {score(state.verdict.location)}</Text>
              <Text style={s.badge}>Room {score(state.verdict.room)}</Text>
              <Text style={s.badge}>Facilities {score(state.verdict.facilities)}</Text>
            </>
          ) : (
            <Text style={s.muted}>{state.kind === 'few' && state.count === 0 ? 'No reviews yet' : state.kind === 'few' ? 'Not enough reviews yet' : 'Verdict not ready yet'}</Text>
          )}
        </View>
        {unknown.length > 0 && <Text style={s.muted}>? {unknown.map((k) => featureLabels[k]).join(', ')} not known</Text>}
      </View>
    </Pressable>
  );
}
