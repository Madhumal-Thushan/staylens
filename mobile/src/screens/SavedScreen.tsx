import { useIsFocused, useNavigation } from '@react-navigation/native';
import { useRef } from 'react';
import { Text } from 'react-native';
import { useLoad } from '../data/useLoad';
import { useApp } from '../state/AppState';
import { Attribution } from '../ui/Attribution';
import { Button, Card, Screen, s } from '../ui/components';
import { LoadState } from '../ui/LoadState';
import { PlaceCard } from '../ui/PlaceCard';

export default function SavedScreen() {
  const nav = useNavigation<any>();
  const { data, saved, toggleSaved } = useApp();

  // Look places up only while this tab is shown; each live lookup is billed.
  const shown = useRef(saved);
  const focused = useIsFocused();
  if (focused) shown.current = saved;
  const load = useLoad(
    () => Promise.all(shown.current.map(async (id) => ({ id, place: await data.summary(id) }))),
    focused ? JSON.stringify(shown.current) : null,
  );

  return (
    <Screen top>
      <Text style={s.h1}>Saved</Text>
      <Text style={s.muted}>{saved.length ? `${saved.length} saved` : 'Nothing saved yet. Use "Save place" on any stay.'}</Text>
      <LoadState {...load} />
      {load.data?.filter((x) => saved.includes(x.id)).map(({ id, place }) =>
        place ? (
          <PlaceCard key={id} place={place} onPress={() => nav.navigate('Place', { id })} />
        ) : (
          <Card key={id}>
            <Text style={s.body}>A saved place is no longer available.</Text>
            <Button outline label="Remove" onPress={() => toggleSaved(id)} />
          </Card>
        ),
      )}
      {saved.length > 0 && <Attribution />}
    </Screen>
  );
}
