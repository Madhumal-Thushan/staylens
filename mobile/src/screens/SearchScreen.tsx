import { useNavigation } from '@react-navigation/native';
import { useState } from 'react';
import { Linking, Pressable, Text } from 'react-native';
import { currentLocation } from '../data/location';
import { StayType } from '../domain/types';
import { useApp } from '../state/AppState';
import { Button, Chip, Field, Row, Screen, s } from '../ui/components';
import { colors } from '../ui/theme';

const types: StayType[] = ['Hotel', 'Villa', 'Cabana', 'Guest house'];

export default function SearchScreen() {
  const nav = useNavigation<any>();
  const { data, query, setQuery, filters, setFilters, recent, remember, setNear } = useApp();
  const [notice, setNotice] = useState('');
  const live = data.kind === 'live';

  const nearMe = async () => {
    const here = live ? await currentLocation() : null;
    if (live && !here) return setNotice('Location is off. Type a town or hotel name instead.');
    setNotice('');
    setNear(here);
    setFilters({ ...filters, sort: 'distance' });
    setQuery('');
    nav.navigate('Results');
  };

  const search = (value: string) => {
    if (live && !value.trim()) return setNotice('Type a town or hotel name, or use your location.');
    setNotice('');
    setNear(null);
    setQuery(value);
    remember(value);
    nav.navigate('Results');
  };

  return (
    <Screen top>
      <Text style={[s.label, { color: colors.accent, letterSpacing: 1 }]}>STAYLENS</Text>
      <Text style={s.h1}>Find a stay people actually loved</Text>
      <Text style={s.muted}>StayLens reviews, scored for location, rooms and facilities.{live ? '' : ' You are seeing sample places.'}</Text>

      <Field label="Where or what?" value={query} onChangeText={setQuery} placeholder="e.g. Ella or Harbour Lantern" returnKeyType="search" onSubmitEditing={() => search(query)} />
      <Button outline label="Use my location" onPress={nearMe} />
      {notice !== '' && <Text accessibilityRole="alert" style={s.body}>{notice}</Text>}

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
      {live && [['Google Maps terms', 'https://maps.google.com/help/terms_maps/'], ['Google privacy policy', 'https://policies.google.com/privacy']].map(([label, url]) => (
        <Pressable key={url} accessibilityRole="link" onPress={() => Linking.openURL(url)} style={{ minHeight: 32, justifyContent: 'center' }}>
          <Text style={s.muted}>{label}</Text>
        </Pressable>
      ))}
    </Screen>
  );
}
