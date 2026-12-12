import AsyncStorage from '@react-native-async-storage/async-storage';
import { act, render, renderHook, screen, userEvent, waitFor } from '@testing-library/react-native';
import * as Location from 'expo-location';
import App from '../App';
import { createLive } from '../src/data/live';
import { DataError, StayData } from '../src/data/source';
import { useLoad } from '../src/data/useLoad';
import { Place } from '../src/domain/types';

jest.mock('expo-location', () => ({
  Accuracy: { Balanced: 3 },
  requestForegroundPermissionsAsync: jest.fn(),
  getCurrentPositionAsync: jest.fn(),
}));

beforeEach(() => AsyncStorage.clear());

const reply = (status: number, body: unknown) =>
  (async () => ({ status, ok: status < 300, json: async () => body })) as unknown as typeof fetch;

describe('live source', () => {
  const params = { query: 'Ella', types: [], near: null, radiusKm: 5 };
  it('maps failures to a kind the screens can explain', async () => {
    const offline = (async () => { throw new TypeError('network'); }) as unknown as typeof fetch;
    await expect(createLive('u', 'k', offline).search(params)).rejects.toMatchObject({ kind: 'offline' });
    await expect(createLive('u', 'k', reply(429, {})).search(params)).rejects.toMatchObject({ kind: 'limit' });
    await expect(createLive('u', 'k', reply(502, {})).search(params)).rejects.toMatchObject({ kind: 'failed' });
    await expect(createLive('u', 'k', reply(404, {})).details('abc')).rejects.toMatchObject({ kind: 'failed' });
    await expect(createLive('u', 'k', reply(404, { error: 'not_found' })).details('abc')).resolves.toBeNull();
  });
});

describe('useLoad', () => {
  it('ignores a late answer for an old key and recovers on retry', async () => {
    let finishOld!: (v: string) => void;
    let fail = true;
    const load = (key: string) => () =>
      key === 'old' ? new Promise<string>((r) => (finishOld = r)) : fail ? Promise.reject(new DataError('offline')) : Promise.resolve('new');
    const hook = await renderHook(({ k }: { k: string }) => useLoad(load(k), k), { initialProps: { k: 'old' } });
    await hook.rerender({ k: 'next' });
    await act(async () => finishOld('stale'));
    await waitFor(() => expect(hook.result.current.error?.kind).toBe('offline'));
    expect(hook.result.current.data).toBeUndefined();
    fail = false;
    await act(async () => hook.result.current.retry());
    await waitFor(() => expect(hook.result.current.data).toBe('new'));
  });
});

const place: Place = {
  id: 'real-1', name: 'Test Lodge', typeLabel: 'Lodge', googleTypes: ['lodging'], area: 'Ella', googleRating: null,
  googleRatingCount: 0, location: { lat: 1, lng: 1 }, distanceKm: null, tint: '#000000',
};
const fake = (): StayData => ({
  kind: 'live',
  search: jest.fn(async () => [place]),
  summary: async () => null,
  details: async () => ({
    place,
    photo: { uri: 'https://example.test/p.jpg', author: 'Photo Person', authorUri: null },
    mapsUri: 'https://example.test/map',
    googleReviews: [{ author: 'Review Person', authorUri: null, avatarUri: null, stars: 4, text: 'Nice.', when: 'a week ago', uri: null }],
  }),
  reviews: () => [],
  verdict: () => undefined,
});

const start = async (data: StayData) => {
  await render(<App data={data} />);
  await screen.findByText('Find a stay people actually loved');
  return userEvent.setup();
};

describe('live screens', () => {
  it('credits Google and authors, and leaves out what is missing', async () => {
    const user = await start(fake());
    await user.type(screen.getByLabelText('Where or what?'), 'Ella');
    await user.press(screen.getByRole('button', { name: 'Search stays' }));
    await user.press(await screen.findByRole('button', { name: /Test Lodge/ }));
    expect(await screen.findByText('Photo: Photo Person')).toBeOnTheScreen();
    expect(screen.getByText('Review Person')).toBeOnTheScreen();
    expect(screen.getByText('Sorted by relevance')).toBeOnTheScreen();
    expect(screen.getAllByText('Google Maps').length).toBeGreaterThan(0);
    expect(screen.queryByText(/undefined|null|km away/)).toBeNull();
  });

  it('does not search without a town, and explains a refused location', async () => {
    jest.mocked(Location.requestForegroundPermissionsAsync).mockResolvedValue({ status: 'denied' } as any);
    const data = fake();
    const user = await start(data);
    await user.press(screen.getByRole('button', { name: 'Search stays' }));
    expect(screen.getByText(/Type a town or hotel name/)).toBeOnTheScreen();
    await user.press(screen.getByRole('button', { name: 'Use my location' }));
    expect(await screen.findByText(/Location is off/)).toBeOnTheScreen();
    expect(data.search).not.toHaveBeenCalled();
  });

  it('offers to remove a saved place that is gone', async () => {
    await AsyncStorage.setItem('staylens.v1', JSON.stringify({ saved: ['gone'] }));
    const user = await start(fake());
    await user.press(screen.getByRole('button', { name: /Saved/ }));
    await user.press(await screen.findByRole('button', { name: 'Remove' }));
    expect(screen.getByText(/Nothing saved yet/)).toBeOnTheScreen();
  });
});
