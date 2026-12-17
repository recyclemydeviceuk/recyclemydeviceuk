import { useCallback, useEffect, useRef, useState } from 'react';
import { ApiResult } from '../services/apiTypes';
import { errorText } from '../utils/format';

/** Loads one thing from the API when the page opens, and again when `key` changes or reload() is called. */
export function useLoad<T>(load: () => Promise<unknown>, key = '') {
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState('');
  const latest = useRef(load);
  latest.current = load;
  const request = useRef(0);

  const reload = useCallback(async () => {
    const id = ++request.current;
    setError('');
    try {
      const response = (await latest.current()) as ApiResult<T>;
      if (id === request.current) setData(response.data ?? null);
    } catch (failure) {
      if (id === request.current) setError(errorText(failure));
    }
  }, []);

  useEffect(() => {
    reload();
  }, [reload, key]);

  return { data, setData, error, reload };
}
