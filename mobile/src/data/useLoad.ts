import { useCallback, useEffect, useRef, useState } from 'react';
import { DataError } from './source';

/** Runs `load` whenever `key` changes. A null key waits. Late answers are ignored. */
export function useLoad<T>(load: () => Promise<T>, key: string | null) {
  const [state, setState] = useState<{ key: string | null; data?: T; error?: DataError }>({ key: null });
  const [attempt, setAttempt] = useState(0);
  const latest = useRef(load);
  latest.current = load;

  useEffect(() => {
    if (key === null) return;
    let stale = false;
    setState({ key: null });
    latest.current().then(
      (data) => !stale && setState({ key, data }),
      (e) => !stale && setState({ key, error: e instanceof DataError ? e : new DataError('failed') }),
    );
    return () => {
      stale = true;
    };
  }, [key, attempt]);

  return {
    data: state.data,
    error: state.error,
    loading: key !== null && state.key !== key,
    retry: useCallback(() => setAttempt((n) => n + 1), []),
  };
}
