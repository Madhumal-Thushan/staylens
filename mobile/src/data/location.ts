import * as Location from 'expo-location';
import { LatLng } from '../domain/types';

/** The phone's position, or null if refused or unavailable. */
export async function currentLocation(): Promise<LatLng | null> {
  try {
    const { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== 'granted') return null;
    const { coords } = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
    return { lat: coords.latitude, lng: coords.longitude };
  } catch {
    return null;
  }
}
