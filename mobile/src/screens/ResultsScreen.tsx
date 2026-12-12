import { useIsFocused, useNavigation } from '@react-navigation/native';
import { useRef, useState } from 'react';
import { Text } from 'react-native';
import { useLoad } from '../data/useLoad';
import { applyFilters } from '../domain/rules';
import { defaultFilters, SearchParams } from '../domain/types';
import { useApp } from '../state/AppState';
import { Attribution } from '../ui/Attribution';
import { Button, Chip, Row, Screen, s } from '../ui/components';
import { LoadState } from '../ui/LoadState';
import { PlaceCard } from '../ui/PlaceCard';
import { mapAvailable, PlacesMap } from '../ui/PlacesMap';

export default function ResultsScreen() {
  const nav = useNavigation<any>();
  const { data, reviews, reported, filters, setFilters, query, near } = useApp();
  const [map, setMap] = useState(false);

  // Each live search is billed, so only search while this screen is the one shown.
  const params: SearchParams = { query, types: filters.types, near, radiusKm: filters.maxKm };
  const needsInput = data.kind === 'live' && !query.trim() && !near;
  const shown = useRef<SearchParams>(params);
  const focused = useIsFocused();
  if (focused) shown.current = params;
  const load = useLoad(() => data.search(shown.current), needsInput ? null : JSON.stringify(shown.current));

  const results = applyFilters(load.data ?? [], reviews, reported, filters);
  const active =
    filters.types.length + filters.musts.length + Number(filters.stayAs !== 'Any') +
    Number(filters.minRating > 0) + Number(filters.maxKm !== defaultFilters.maxKm);
  const open = (id: string) => nav.navigate('Place', { id });
  const canMap = mapAvailable(data.kind);

  return (
    <Screen>
      <Text style={s.h2}>{query.trim() || (near ? 'Stays near you' : 'All stays')}</Text>
      {load.data && <Text style={s.muted}>{results.length} places{data.kind === 'sample' ? ' · sample data' : ''}</Text>}
      <Row>
        {canMap && <Chip label="List" on={!map} onPress={() => setMap(false)} />}
        {canMap && <Chip label="Map" on={map} onPress={() => setMap(true)} />}
        <Chip label={active ? `Filters · ${active}` : 'Filters'} on={false} onPress={() => nav.navigate('Filters')} />
        <Chip label={filters.sort === 'rating' ? 'Top rated' : 'Nearest'} on={false}
          onPress={() => setFilters({ ...filters, sort: filters.sort === 'rating' ? 'distance' : 'rating' })} />
      </Row>

      {needsInput && <Text style={s.body}>Type a town or hotel name, or use your location.</Text>}
      <LoadState {...load} />
      {load.data && results.length === 0 ? (
        <>
          <Text style={s.h2}>No stays match</Text>
          <Text style={s.muted}>Try another name or area, or clear the filters.</Text>
          <Button outline label="Clear filters" onPress={() => setFilters(defaultFilters)} />
        </>
      ) : map && canMap ? (
        <PlacesMap kind={data.kind} places={results.map((r) => r.place)} onOpen={open} />
      ) : (
        results.map((r) => <PlaceCard key={r.place.id} place={r.place} unknown={r.unknown} onPress={() => open(r.place.id)} />)
      )}
      {results.length > 0 && <Attribution />}
    </Screen>
  );
}
