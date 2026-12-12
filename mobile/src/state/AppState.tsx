import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, ReactNode, useContext, useEffect, useMemo, useState } from 'react';
import { defaultData } from '../data';
import { StayData } from '../data/source';
import { defaultFilters, Filters, LatLng, Review } from '../domain/types';

const KEY = 'staylens.v1';

export interface Persisted {
  saved: string[];
  reported: string[];
  recent: string[];
  reviews: Review[];
}

export const emptyPersisted: Persisted = { saved: [], reported: [], recent: [], reviews: [] };

const strings = (v: unknown): string[] =>
  Array.isArray(v) && v.every((x) => typeof x === 'string') ? v : [];

const isReview = (v: any): v is Review =>
  !!v && typeof v.id === 'string' && typeof v.placeId === 'string' && typeof v.userId === 'string' &&
  typeof v.text === 'string' && typeof v.stars === 'number' && typeof v.answers === 'object' && !!v.answers;

export function loadState(raw: string | null): Persisted {
  try {
    const data = JSON.parse(raw ?? '{}') ?? {};
    return {
      saved: strings(data.saved),
      reported: strings(data.reported),
      recent: strings(data.recent),
      reviews: Array.isArray(data.reviews) ? data.reviews.filter(isReview) : [],
    };
  } catch {
    return emptyPersisted;
  }
}

export const upsertReview = (list: Review[], review: Review): Review[] => [
  ...list.filter((r) => !(r.userId === review.userId && r.placeId === review.placeId)),
  review,
];

export const ME = 'me';

function useStore(data: StayData) {
  const [stored, setStored] = useState<Persisted>(emptyPersisted);
  const [ready, setReady] = useState(false);
  const [filters, setFilters] = useState<Filters>(defaultFilters);
  const [query, setQuery] = useState('');
  const [near, setNear] = useState<LatLng | null>(null);

  useEffect(() => {
    AsyncStorage.getItem(KEY)
      .then((raw) => setStored(loadState(raw)))
      .catch(() => {})
      .finally(() => setReady(true));
  }, []);

  // Never write before the first read, or a slow read would be overwritten.
  useEffect(() => {
    if (ready) AsyncStorage.setItem(KEY, JSON.stringify(stored)).catch(() => {});
  }, [ready, stored]);

  const reviews = useMemo(() => [...data.reviews(), ...stored.reviews], [data, stored.reviews]);

  return {
    ready,
    data,
    filters,
    setFilters,
    query,
    setQuery,
    near,
    setNear,
    reviews,
    saved: stored.saved,
    reported: stored.reported,
    recent: stored.recent,
    toggleSaved: (id: string) =>
      setStored((s) => ({ ...s, saved: s.saved.includes(id) ? s.saved.filter((x) => x !== id) : [...s.saved, id] })),
    report: (id: string) => setStored((s) => ({ ...s, reported: [...s.reported, id] })),
    addReview: (review: Review) =>
      setStored((s) => ({
        ...s,
        reviews: upsertReview(s.reviews, review),
        reported: s.reported.filter((id) => id !== review.id),
      })),
    remember: (q: string) => {
      const value = q.trim();
      if (value) setStored((s) => ({ ...s, recent: [value, ...s.recent.filter((x) => x !== value)].slice(0, 3) }));
    },
  };
}

const Context = createContext<ReturnType<typeof useStore> | null>(null);

export function AppProvider({ children, data = defaultData }: { children: ReactNode; data?: StayData }) {
  const store = useStore(data);
  return <Context.Provider value={store}>{store.ready ? children : null}</Context.Provider>;
}

export function useApp() {
  const store = useContext(Context);
  if (!store) throw new Error('useApp needs AppProvider');
  return store;
}
