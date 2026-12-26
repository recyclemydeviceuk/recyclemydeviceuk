import { useEffect, useRef } from 'react';

/** Runs `refresh` when someone returns to this browser tab. Orders open in tabs of their own, so a list behind them goes out of date. */
export function useComeBack(refresh: () => void) {
  const latest = useRef(refresh);
  latest.current = refresh;

  useEffect(() => {
    const onChange = () => document.visibilityState === 'visible' && latest.current();
    document.addEventListener('visibilitychange', onChange);
    return () => document.removeEventListener('visibilitychange', onChange);
  }, []);
}
