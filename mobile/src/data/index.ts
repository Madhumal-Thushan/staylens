import { createLive } from './live';
import { sampleData } from './sample';
import { StayData } from './source';

const url = process.env.EXPO_PUBLIC_SUPABASE_URL;
const key = process.env.EXPO_PUBLIC_SUPABASE_KEY;

/** Live places once both settings are in mobile/.env, sample places otherwise. */
export const defaultData: StayData = url && key ? createLive(url, key) : sampleData;
