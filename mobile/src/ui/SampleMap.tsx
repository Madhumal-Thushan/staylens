import { Pressable, Text, View } from 'react-native';
import { Place } from '../domain/types';
import { s } from './components';
import { colors } from './theme';

// Fixed spots: sample towns are far apart, so true positions would pile the pins up.
const spots = [[40, 18], [8, 34], [62, 40], [30, 54], [66, 68], [12, 76]];

/** A drawn stand-in for the map, for sample places only. */
export function SampleMap({ places, onOpen }: { places: Place[]; onOpen: (id: string) => void }) {
  return (
    <View style={{ height: 420, borderRadius: 16, backgroundColor: '#DDE7E0' }}>
      <Text style={[s.muted, { padding: 12 }]}>Map preview (sample).</Text>
      {places.map((p, i) => (
        <Pressable key={p.id} accessibilityRole="button" accessibilityLabel={`${p.name} on map`} onPress={() => onOpen(p.id)}
          style={{ position: 'absolute', left: `${spots[i % spots.length][0]}%`, top: `${spots[i % spots.length][1]}%`, minHeight: 44, justifyContent: 'center', paddingHorizontal: 12, borderRadius: 22, backgroundColor: colors.accent }}>
          <Text style={{ color: '#FFFFFF', fontWeight: '600' }}>{p.googleRating ?? '–'} ★</Text>
        </Pressable>
      ))}
    </View>
  );
}
