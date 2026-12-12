import { useNavigation } from '@react-navigation/native';
import { Text } from 'react-native';
import { applyFilters } from '../domain/rules';
import { defaultFilters, Filters, MustHave, StayAs, StayType } from '../domain/types';
import { useApp } from '../state/AppState';
import { Button, Chip, Row, Screen, s } from '../ui/components';
import { featureLabels } from '../ui/PlaceCard';

const types: StayType[] = ['Hotel', 'Villa', 'Cabana', 'Guest house'];
const stayAs: StayAs[] = ['Any', 'Entire place', 'Private room'];
const musts: MustHave[] = ['pool', 'breakfast', 'parking', 'wifi'];
const ratings: Filters['minRating'][] = [0, 4, 4.5];
const distances: Filters['maxKm'][] = [2, 5, 10, 20];

const toggle = <T,>(list: T[], v: T) => (list.includes(v) ? list.filter((x) => x !== v) : [...list, v]);

export default function FiltersScreen() {
  const nav = useNavigation<any>();
  const { data, reviews, reported, filters, setFilters, query } = useApp();
  const set = (patch: Partial<Filters>) => setFilters({ ...filters, ...patch });
  const count = applyFilters(data.places(), reviews, reported, filters, query).length;

  return (
    <Screen>
      <Text style={s.label}>Type of stay</Text>
      <Row>{types.map((t) => <Chip key={t} label={t} on={filters.types.includes(t)} onPress={() => set({ types: toggle(filters.types, t) })} />)}</Row>
      <Text style={s.label}>Stay as</Text>
      <Row>{stayAs.map((v) => <Chip key={v} label={v} on={filters.stayAs === v} onPress={() => set({ stayAs: v })} />)}</Row>
      <Text style={s.label}>Must have</Text>
      <Row>{musts.map((m) => <Chip key={m} label={featureLabels[m]} on={filters.musts.includes(m)} onPress={() => set({ musts: toggle(filters.musts, m) })} />)}</Row>
      <Text style={s.muted}>From StayLens reviews. Places we know nothing about are listed last, marked "?".</Text>
      <Text style={s.label}>Google rating</Text>
      <Row>{ratings.map((r) => <Chip key={r} label={r ? `${r.toFixed(1)}+` : 'Any'} on={filters.minRating === r} onPress={() => set({ minRating: r })} />)}</Row>
      <Text style={s.label}>Distance</Text>
      <Row>{distances.map((d) => <Chip key={d} label={`${d} km`} on={filters.maxKm === d} onPress={() => set({ maxKm: d })} />)}</Row>

      <Button label={`Show ${count} stays`} onPress={() => nav.goBack()} />
      <Button outline label="Reset" onPress={() => setFilters(defaultFilters)} />
    </Screen>
  );
}
