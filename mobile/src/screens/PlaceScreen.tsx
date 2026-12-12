import { useNavigation, useRoute } from '@react-navigation/native';
import { Image, Linking, Pressable, Text, View } from 'react-native';
import { MIN_REVIEWS, verdictFor, visibleReviews } from '../domain/rules';
import { useLoad } from '../data/useLoad';
import { useApp } from '../state/AppState';
import { Attribution } from '../ui/Attribution';
import { LoadState } from '../ui/LoadState';
import { Button, Card, Row, Screen, s } from '../ui/components';
import { score } from '../ui/PlaceCard';
import { colors } from '../ui/theme';

const stars = (n: number) => '★'.repeat(Math.round(n)) + '☆'.repeat(Math.max(0, 5 - Math.round(n)));

export default function PlaceScreen() {
  const nav = useNavigation<any>();
  const { id } = useRoute<any>().params;
  const { data, reviews, reported, report, saved, toggleSaved } = useApp();
  const load = useLoad(() => data.details(id), id);
  const isSaved = saved.includes(id);
  if (!load.data) {
    return (
      <Screen>
        <LoadState {...load} />
        {load.data === null && <Text style={s.h2}>This place is no longer available</Text>}
        {load.data === null && isSaved && <Button outline label="Remove from saved" onPress={() => toggleSaved(id)} />}
      </Screen>
    );
  }
  const { place, photo, googleReviews, mapsUri } = load.data;
  const link = (url: string | null) => url && Linking.openURL(url);

  const visible = visibleReviews(reviews, id, reported);
  const state = verdictFor(data.verdict(id), visible);

  return (
    <Screen>
      {photo ? (
        <View style={{ gap: 4 }}>
          <Image source={{ uri: photo.uri }} accessibilityLabel={`Photo of ${place.name}`} style={{ height: 200, borderRadius: 16, backgroundColor: place.tint }} />
          <Pressable accessibilityRole="link" onPress={() => link(photo.authorUri)}>
            <Text style={s.muted}>Photo: {photo.author}</Text>
          </Pressable>
        </View>
      ) : (
        <View style={{ height: 120, borderRadius: 16, backgroundColor: place.tint, padding: 12, justifyContent: 'flex-end' }}>
          <Text style={[s.badge, { alignSelf: 'flex-start' }]}>{data.kind === 'sample' ? 'Sample place · no photo' : 'No photo'}</Text>
        </View>
      )}
      <Text style={s.h1}>{place.name}</Text>
      <Text style={s.muted}>{place.typeLabel} · {place.area}{place.distanceKm == null ? '' : ` · ${place.distanceKm} km away`}</Text>
      {place.googleRating != null && (
        <Text style={s.body}><Text style={{ color: colors.star, fontWeight: '600' }}>★ {place.googleRating}</Text> · {place.googleRatingCount} Google ratings</Text>
      )}
      <Attribution />
      <Button outline label={isSaved ? 'Remove from saved' : 'Save place'} onPress={() => toggleSaved(id)} />

      <Card>
        <Text style={s.h2}>AI verdict</Text>
        {state.kind === 'few' && (
          <>
            <Text style={s.body}>Not enough reviews yet</Text>
            <Text style={s.muted}>A verdict needs {MIN_REVIEWS} StayLens reviews. This place has {state.count}.</Text>
          </>
        )}
        {state.kind === 'pending' && <Text style={s.body}>Verdict not ready yet. It is written once AI scoring is connected.</Text>}
        {state.kind === 'ready' && (
          <>
            <Text style={s.muted}>Based on {state.count} StayLens reviews</Text>
            {([['Location', state.verdict.location], ['Room quality', state.verdict.room], ['Facilities', state.verdict.facilities]] as const).map(([label, n]) => (
              <View key={label} style={{ gap: 4 }}>
                <View style={s.between}>
                  <Text style={[s.body, { fontWeight: '600' }]}>{label}</Text>
                  <Text style={[s.body, { color: colors.accentInk, fontWeight: '600' }]}>{n == null ? score(n) : `${score(n)} / 5`}</Text>
                </View>
                <View style={{ height: 8, borderRadius: 4, backgroundColor: colors.line, overflow: 'hidden' }}>
                  <View style={{ height: 8, backgroundColor: colors.accent, width: `${((n ?? 0) / 5) * 100}%` }} />
                </View>
              </View>
            ))}
            <Text style={s.body}>{state.verdict.summary}</Text>
            <Text style={[s.body, { color: colors.accentInk }]}>Pros: {state.verdict.pros.join(', ')}</Text>
            <Text style={[s.body, { color: colors.warnInk }]}>Cons: {state.verdict.cons.join(', ')}</Text>
            <Text style={s.muted}>Sample verdict. Scores can miss details.</Text>
          </>
        )}
      </Card>

      <Text style={s.h2}>StayLens reviews</Text>
      <Button label="Write a review" onPress={() => nav.navigate('WriteReview', { id })} />
      {visible.length === 0 && <Text style={s.muted}>No reviews yet. Be the first.</Text>}
      {visible.map((r) => (
        <Card key={r.id}>
          <Row>
            <Text style={[s.body, { fontWeight: '600' }]}>{r.author}</Text>
            <Text style={{ color: colors.star }} accessibilityLabel={`${r.stars} out of 5 stars`}>{stars(r.stars)}</Text>
          </Row>
          <Text style={s.body}>{r.text}</Text>
          <Pressable accessibilityRole="button" accessibilityLabel={`Report review by ${r.author}`} onPress={() => report(r.id)} style={{ minHeight: 44, justifyContent: 'center' }}>
            <Text style={s.muted}>Report</Text>
          </Pressable>
        </Card>
      ))}

      <Text style={s.h2}>Reviews from Google</Text>
      {googleReviews.length > 0 && <Text style={s.muted}>Sorted by relevance</Text>}
      {googleReviews.length === 0 && <Text style={s.muted}>Google has no reviews for this place.</Text>}
      {googleReviews.map((r, i) => (
        <Card key={i}>
          <Pressable accessibilityRole="link" onPress={() => link(r.authorUri)} style={[s.row, { minHeight: 32 }]}>
            {r.avatarUri && <Image source={{ uri: r.avatarUri }} style={{ width: 28, height: 28, borderRadius: 14 }} />}
            <Text style={[s.body, { fontWeight: '600' }]}>{r.author}</Text>
            <Text style={{ color: colors.star }} accessibilityLabel={`${r.stars} out of 5 stars`}>{stars(r.stars)}</Text>
          </Pressable>
          {r.when !== '' && <Text style={s.muted}>{r.when}</Text>}
          <Text style={s.body}>{r.text}</Text>
          {r.uri && (
            <Pressable accessibilityRole="link" onPress={() => link(r.uri)} style={{ minHeight: 32, justifyContent: 'center' }}>
              <Text style={s.muted}>View on Google Maps</Text>
            </Pressable>
          )}
        </Card>
      ))}
      <Attribution />

      <Button label="Open in Google Maps" onPress={() => Linking.openURL(mapsUri)} />
    </Screen>
  );
}
