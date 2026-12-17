import { useState } from 'react';

/** Splits a list that is already loaded into pages. Give it a new `key` (search and filters) to go back to page 1. */
export function usePages<T>(items: T[], pageSize: number, key = '') {
  const [page, setPage] = useState(1);
  const [shown, setShown] = useState(key);
  if (shown !== key) {
    setShown(key);
    setPage(1);
  }

  const pages = Math.ceil(items.length / pageSize);
  const current = Math.min(page, Math.max(pages, 1));
  return { rows: items.slice((current - 1) * pageSize, current * pageSize), page: current, pages, setPage };
}
