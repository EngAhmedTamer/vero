import { useEffect, useState } from 'react';
import { tmdb, TmdbError, getToken, isMock } from './tmdb';

export function useTmdb<T>(path: string | null, params: Record<string, string | number | boolean | undefined> = {}) {
  const key = path ? path + JSON.stringify(params) : '';
  const [state, setState] = useState<{ data: T | null; error: string | null; loading: boolean }>({ data: null, error: null, loading: !!path });
  const [nonce, setNonce] = useState(0);
  useEffect(() => {
    if (!path) return;
    if (!getToken() && !isMock) {
      setState({ data: null, error: 'missing-token', loading: false });
      return;
    }
    let live = true;
    setState((s) => ({ data: s.data, error: null, loading: true }));
    tmdb<T>(path, params)
      .then((d) => live && setState({ data: d, error: null, loading: false }))
      .catch((e: unknown) => live && setState({ data: null, error: e instanceof TmdbError ? e.message : 'network', loading: false }));
    return () => {
      live = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, nonce]);
  return { ...state, retry: () => setNonce((n) => n + 1) };
}
