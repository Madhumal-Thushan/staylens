import { useNavigation } from '@react-navigation/native';
import { Text } from 'react-native';
import { useApp } from '../state/AppState';
import { Screen, s } from '../ui/components';
import { PlaceCard } from '../ui/PlaceCard';

export default function SavedScreen() {
  const nav = useNavigation<any>();
  const { data, saved } = useApp();
  const places = data.places().filter((p) => saved.includes(p.id));
  return (
    <Screen top>
      <Text style={s.h1}>Saved</Text>
      <Text style={s.muted}>{places.length ? `${places.length} saved` : 'Nothing saved yet. Use "Save place" on any stay.'}</Text>
      {places.map((p) => <PlaceCard key={p.id} place={p} onPress={() => nav.navigate('Place', { id: p.id })} />)}
    </Screen>
  );
}
