import { useEffect, useState } from 'react';

export type Remote<T> =
  { status: 'loading' } | { status: 'error'; error: unknown } | { status: 'ready'; data: T };

interface Settled<T> {
  fetcher: () => Promise<T>;
  attempt: number;
  outcome: { ok: true; data: T } | { ok: false; error: unknown };
}

/**
 * Loads data when the component mounts and whenever `fetcher` changes (keep it stable with
 * `useCallback`). `reload()` runs it again. "Loading" is derived rather than set in the effect:
 * a result only counts while it belongs to the current fetcher + attempt.
 */
export function useRemote<T>(fetcher: () => Promise<T>): { state: Remote<T>; reload: () => void } {
  const [attempt, setAttempt] = useState(0);
  const [settled, setSettled] = useState<Settled<T> | null>(null);

  useEffect(() => {
    let cancelled = false;
    const settle = (outcome: Settled<T>['outcome']) => {
      if (!cancelled) setSettled({ fetcher, attempt, outcome });
    };
    fetcher().then(
      (data) => settle({ ok: true, data }),
      (error: unknown) => settle({ ok: false, error }),
    );
    return () => {
      cancelled = true;
    };
  }, [fetcher, attempt]);

  const current = settled?.fetcher === fetcher && settled.attempt === attempt ? settled : null;
  let state: Remote<T> = { status: 'loading' };
  if (current) {
    state = current.outcome.ok
      ? { status: 'ready', data: current.outcome.data }
      : { status: 'error', error: current.outcome.error };
  }
  return { state, reload: () => setAttempt((value) => value + 1) };
}
