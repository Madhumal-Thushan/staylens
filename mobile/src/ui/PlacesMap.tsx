import { Platform, View } from 'react-native';
import MapView, { Marker, PROVIDER_GOOGLE } from 'react-native-maps';
import { Place } from '../domain/types';
import { SampleMap } from './SampleMap';

/** Google places may only be drawn on a Google map, which this step has on Android only. */
export const mapAvailable = (kind: 'sample' | 'live') => kind === 'sample' || Platform.OS === 'android';

export function PlacesMap({ kind, places, onOpen }: { kind: 'sample' | 'live'; places: Place[]; onOpen: (id: string) => void }) {
  if (kind === 'sample') return <SampleMap places={places} onOpen={onOpen} />;
  if (!places.length) return null;
  const lats = places.map((p) => p.location.lat);
  const lngs = places.map((p) => p.location.lng);
  const mid = (v: number[]) => (Math.min(...v) + Math.max(...v)) / 2;
  const span = (v: number[]) => Math.max((Math.max(...v) - Math.min(...v)) * 1.3, 0.02);
  return (
    <View style={{ height: 420, borderRadius: 16, overflow: 'hidden' }}>
      <MapView
        key={places.map((p) => p.id).join()}
        provider={PROVIDER_GOOGLE}
        style={{ flex: 1 }}
        initialRegion={{ latitude: mid(lats), longitude: mid(lngs), latitudeDelta: span(lats), longitudeDelta: span(lngs) }}>
        {places.map((p) => (
          <Marker key={p.id} coordinate={{ latitude: p.location.lat, longitude: p.location.lng }}
            title={p.name} description={p.googleRating == null ? p.typeLabel : `${p.googleRating} ★`}
            onCalloutPress={() => onOpen(p.id)} />
        ))}
      </MapView>
    </View>
  );
}
