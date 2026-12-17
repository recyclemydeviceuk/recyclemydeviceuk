import { useCallback, useEffect, useRef, useState } from 'react';
import { errorText } from '../utils/format';

type Params = Record<string, string | number>;

interface Body<T> {
  data?: T[];
  pagination?: { total?: number; pages?: number };
}

interface Options<T> {
  /** The API call, for example adminAPI.orders.getAll */
  load: (params: Params) => Promise<unknown>;
  /** Extra filters. Empty ones and "all" are not sent. */
  filters?: Record<string, string>;
  pageSize?: number;
  /** Where the rows are, when they are not simply in "data". */
  pick?: (body: never) => T[];
}

const clean = (filters: Record<string, string>) =>
  Object.fromEntries(Object.entries(filters).filter(([, value]) => value && value !== 'all'));

/**
 * A searchable list that the server pages. Changing the search or a filter goes back to page 1, and a slow reply
 * can't replace a newer one.
 */
export function usePagedList<T>({ load, filters = {}, pageSize = 20, pick }: Options<T>) {
  const [search, setSearch] = useState('');
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(1);
  const [items, setItems] = useState<T[]>([]);
  const [body, setBody] = useState<unknown>(null);
  const [total, setTotal] = useState(0);
  const [pages, setPages] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const request = useRef(0);
  const latest = useRef({ load, pick });
  latest.current = { load, pick };

  useEffect(() => {
    const timer = setTimeout(() => setQuery(search.trim()), 350);
    return () => clearTimeout(timer);
  }, [search]);

  const wanted = JSON.stringify(clean({ ...filters, search: query }));
  const [shown, setShown] = useState(wanted);
  if (shown !== wanted) {
    setShown(wanted);
    setPage(1);
  }

  const reload = useCallback(async () => {
    const id = ++request.current;
    setLoading(true);
    setError('');
    try {
      const response = (await latest.current.load({ ...JSON.parse(wanted), page, limit: pageSize })) as Body<T>;
      if (id !== request.current) return;
      const rows = latest.current.pick ? latest.current.pick(response as never) : response.data || [];
      const lastPage = response.pagination?.pages || 0;
      // The last item on the last page was just deleted
      if (rows.length === 0 && page > 1 && page > lastPage) return setPage(Math.max(1, lastPage));
      setItems(rows);
      setBody(response);
      setTotal(response.pagination?.total ?? rows.length);
      setPages(lastPage);
    } catch (failure) {
      if (id === request.current) setError(errorText(failure, 'We couldn’t load this list. Please try again.'));
    } finally {
      if (id === request.current) setLoading(false);
    }
  }, [wanted, page, pageSize]);

  useEffect(() => {
    reload();
  }, [reload]);

  /** Every row that matches the search and filters, not only this page. Used for CSV downloads. */
  const loadAll = useCallback(async () => {
    const rows: T[] = [];
    for (let next = 1, last = 1; next <= last; next++) {
      const response = (await latest.current.load({ ...JSON.parse(wanted), page: next, limit: 200 })) as Body<T>;
      rows.push(...(latest.current.pick ? latest.current.pick(response as never) : response.data || []));
      last = response.pagination?.pages || 1;
    }
    return rows;
  }, [wanted]);

  return { items, setItems, body, total, pages, page, pageSize, setPage, search, setSearch, loading, error, reload, loadAll };
}
