import { useNavigation } from '@react-navigation/native';
import { Text } from 'react-native';
import { StayType } from '../domain/types';
import { useApp } from '../state/AppState';
import { Button, Chip, Field, Row, Screen, s } from '../ui/components';
import { colors } from '../ui/theme';

const types: StayType[] = ['Hotel', 'Villa', 'Cabana', 'Guest house'];

export default function SearchScreen() {
  const nav = useNavigation<any>();
  const { query, setQuery, filters, setFilters, recent, remember } = useApp();

  const search = (value: string) => {
    setQuery(value);
    remember(value);
    nav.navigate('Results');
  };

  return (
    <Screen top>
      <Text style={[s.label, { color: colors.accent, letterSpacing: 1 }]}>STAYLENS</Text>
      <Text style={s.h1}>Find a stay people actually loved</Text>
      <Text style={s.muted}>StayLens reviews, scored for location, rooms and facilities. You are seeing sample places.</Text>

      <Field label="Where or what?" value={query} onChangeText={setQuery} placeholder="e.g. Ella or Harbour Lantern" returnKeyType="search" onSubmitEditing={() => search(query)} />
      <Button outline label="Use my location" onPress={() => {
        setFilters({ ...filters, sort: 'distance' });
        setQuery('');
        nav.navigate('Results');
      }} />

      <Text style={s.label}>Type of stay</Text>
      <Row>
        <Chip label="Any" on={filters.types.length === 0} onPress={() => setFilters({ ...filters, types: [] })} />
        {types.map((t) => (
          <Chip key={t} label={t} on={filters.types.includes(t)} onPress={() => setFilters({ ...filters, types: [t] })} />
        ))}
      </Row>

      {recent.length > 0 && <Text style={s.label}>Recent</Text>}
      {recent.map((r) => (
        <Button key={r} outline label={r} onPress={() => search(r)} />
      ))}

      <Button label="Search stays" onPress={() => search(query)} />
    </Screen>
  );
}
