import { useNavigation } from '@react-navigation/native';
import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { applyFilters } from '../domain/rules';
import { defaultFilters } from '../domain/types';
import { useApp } from '../state/AppState';
import { Button, Chip, Row, Screen, s } from '../ui/components';
import { PlaceCard } from '../ui/PlaceCard';
import { colors } from '../ui/theme';

export default function ResultsScreen() {
  const nav = useNavigation<any>();
  const { data, reviews, reported, filters, setFilters, query } = useApp();
  const [map, setMap] = useState(false);
  const results = applyFilters(data.places(), reviews, reported, filters, query);
  const active =
    filters.types.length + filters.musts.length + Number(filters.stayAs !== 'Any') +
    Number(filters.minRating > 0) + Number(filters.maxKm !== defaultFilters.maxKm);
  const open = (id: string) => nav.navigate('Place', { id });

  return (
    <Screen>
      <Text style={s.h2}>{query.trim() || 'All stays'}</Text>
      <Text style={s.muted}>{results.length} places · within {filters.maxKm} km · sample data</Text>
      <Row>
        <Chip label="List" on={!map} onPress={() => setMap(false)} />
        <Chip label="Map" on={map} onPress={() => setMap(true)} />
        <Chip label={active ? `Filters · ${active}` : 'Filters'} on={false} onPress={() => nav.navigate('Filters')} />
        <Chip label={filters.sort === 'rating' ? 'Top rated' : 'Nearest'} on={false}
          onPress={() => setFilters({ ...filters, sort: filters.sort === 'rating' ? 'distance' : 'rating' })} />
      </Row>

      {results.length === 0 ? (
        <>
          <Text style={s.h2}>No stays match</Text>
          <Text style={s.muted}>Try another name or area, or clear the filters.</Text>
          <Button outline label="Clear filters" onPress={() => setFilters(defaultFilters)} />
        </>
      ) : map ? (
        <View style={{ height: 420, borderRadius: 16, backgroundColor: '#DDE7E0' }}>
          <Text style={[s.muted, { padding: 12 }]}>Map preview (sample). The real map arrives with live places.</Text>
          {results.map(({ place }) => (
            <Pressable key={place.id} accessibilityRole="button" accessibilityLabel={`${place.name}, rated ${place.googleRating}`} onPress={() => open(place.id)}
              style={{ position: 'absolute', left: `${place.pin.x * 80}%`, top: `${15 + place.pin.y * 75}%`, minHeight: 44, justifyContent: 'center', paddingHorizontal: 12, borderRadius: 22, backgroundColor: colors.accent }}>
              <Text style={{ color: '#FFFFFF', fontWeight: '600' }}>{place.googleRating} ★</Text>
            </Pressable>
          ))}
        </View>
      ) : (
        results.map((r) => <PlaceCard key={r.place.id} place={r.place} unknown={r.unknown} onPress={() => open(r.place.id)} />)
      )}
    </Screen>
  );
}
