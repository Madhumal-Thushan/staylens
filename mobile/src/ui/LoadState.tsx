import { Text } from 'react-native';
import { DataError } from '../data/source';
import { Button, s } from './components';

const messages: Record<DataError['kind'], string> = {
  offline: 'No connection. Check your internet and try again.',
  limit: "Today's limit for Google lookups is used up. It resets tomorrow.",
  failed: 'Could not load places.',
};

export function LoadState({ loading, error, retry }: { loading: boolean; error?: DataError; retry: () => void }) {
  if (loading) return <Text style={s.muted}>Loading…</Text>;
  if (!error) return null;
  return (
    <>
      <Text accessibilityRole="alert" style={s.body}>{messages[error.kind]}</Text>
      <Button outline label="Try again" onPress={retry} />
    </>
  );
}
