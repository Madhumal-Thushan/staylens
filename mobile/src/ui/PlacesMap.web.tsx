import { Place } from '../domain/types';
import { SampleMap } from './SampleMap';

export const mapAvailable = (kind: 'sample' | 'live') => kind === 'sample';

export function PlacesMap({ places, onOpen }: { kind: 'sample' | 'live'; places: Place[]; onOpen: (id: string) => void }) {
  return <SampleMap places={places} onOpen={onOpen} />;
}
