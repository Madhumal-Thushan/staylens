import AsyncStorage from '@react-native-async-storage/async-storage';
import { render, screen, userEvent } from '@testing-library/react-native';
import App from '../App';

beforeEach(() => AsyncStorage.clear());

const start = async () => {
  await render(<App />);
  await screen.findByText('Find a stay people actually loved');
  return userEvent.setup();
};
const button = (name: string | RegExp) => screen.getByRole('button', { name });

it('goes from search to results to a place with a verdict, and saves it', async () => {
  const user = await start();
  await user.type(screen.getByLabelText('Where or what?'), 'Ella');
  await user.press(button('Search stays'));
  await user.press(await screen.findByRole('button', { name: /Misty Ridge Villa/ }));
  expect(await screen.findByText('Based on 3 StayLens reviews')).toBeOnTheScreen();
  expect(screen.getByText('Reviews from Google')).toBeOnTheScreen();
  await user.press(button('Save place'));
  expect(button('Remove from saved')).toBeOnTheScreen();
});

it('shows an empty state when nothing matches', async () => {
  const user = await start();
  await user.type(screen.getByLabelText('Where or what?'), 'nowhere');
  await user.press(button('Search stays'));
  expect(await screen.findByText('No stays match')).toBeOnTheScreen();
});

it('accepts a review and only gives a verdict from 3', async () => {
  const user = await start();
  await user.press(button('Search stays'));
  await user.press(await screen.findByRole('button', { name: /Little Rock Guest House/ }));
  expect(await screen.findByText('Not enough reviews yet')).toBeOnTheScreen();

  await user.press(button('Write a review'));
  await user.press(await screen.findByRole('button', { name: 'Post review' }));
  expect(screen.getByText('Choose a star rating.')).toBeOnTheScreen();
  await user.press(button('4 stars'));
  await user.type(screen.getByLabelText('About your stay'), 'Friendly family and a tidy, simple room.');
  await user.press(button('Post review'));
  expect(await screen.findByText('Friendly family and a tidy, simple room.')).toBeOnTheScreen();
  expect(screen.getByText('Not enough reviews yet')).toBeOnTheScreen();
});

it('ranks places for an Ask AI sentence and says when it recognises nothing', async () => {
  const user = await start();
  await user.press(button(/Ask AI/));
  const input = await screen.findByLabelText('What are you looking for?');
  await user.type(input, 'private pool with sea view');
  await user.press(button('Find my stay'));
  expect(await screen.findByText('Checked 4 places with 3 or more reviews')).toBeOnTheScreen();
  expect(screen.getByRole('button', { name: /Palm Cove Cabanas/ })).toBeOnTheScreen();

  await user.clear(input);
  await user.type(input, 'purple elephants');
  await user.press(button('Find my stay'));
  expect(screen.getByText(/did not recognise anything/i)).toBeOnTheScreen();
});
