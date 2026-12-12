import { Text } from 'react-native';
import { useApp } from '../state/AppState';

/** Google requires this wherever its content is shown away from a Google map. */
export function Attribution() {
  const { data } = useApp();
  if (data.kind !== 'live') return null;
  return <Text style={{ fontSize: 12, color: '#5E5E5E' }}>Google Maps</Text>;
}
