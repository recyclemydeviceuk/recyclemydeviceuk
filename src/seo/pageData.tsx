import { createContext, ReactNode, useContext, useEffect, useState } from 'react';
import { BlogArticle, BlogPost } from '../data/blog';
import { FAQCategory } from '../data/faqs';
import { CatalogueDevice } from '../services/catalogue';
import { ReviewsData } from '../services/reviews';
import { PriceList } from './prices';
import { PlacePage } from './places';

/** Facts the build puts inside each page, so it is complete before any request is made. */
export interface PageData {
  path: string;
  devices?: CatalogueDevice[];
  /** Price lists by phone id. */
  prices?: Record<string, PriceList>;
  place?: PlacePage;
  reviews?: ReviewsData;
  faqs?: FAQCategory[];
  posts?: BlogPost[];
  article?: BlogArticle;
  /** When the local details were last checked, for example "16 December 2026" */
  updated?: string;
}

const PageDataContext = createContext<PageData | null>(null);

export function PageDataProvider({ value, children }: { value: PageData | null; children: ReactNode }) {
  return <PageDataContext.Provider value={value}>{children}</PageDataContext.Provider>;
}

/** The data built into this HTML file, or null when the visitor has moved on to a different page. */
export function useBuiltPageData(path: string): PageData | null {
  const data = useContext(PageDataContext);
  return data?.path === path ? data : null;
}

/** Same, but fetches the data file when the visitor arrives by clicking a link inside the site. */
export function usePageData(path: string): { data: PageData | null; missing: boolean } {
  const built = useBuiltPageData(path);
  const [fetched, setFetched] = useState<PageData | null>(null);
  const [missing, setMissing] = useState(false);

  useEffect(() => {
    if (built) return;
    let cancelled = false;
    setMissing(false);

    fetch(`/data${path}.json`)
      .then((response) => {
        if (!response.ok || !response.headers.get('content-type')?.includes('json')) throw new Error('Not found');
        return response.json();
      })
      .then((data: PageData) => !cancelled && setFetched(data))
      .catch(() => !cancelled && setMissing(true));

    return () => {
      cancelled = true;
    };
  }, [path, built]);

  return { data: built || (fetched?.path === path ? fetched : null), missing };
}

export function readBuiltPageData(): PageData | null {
  try {
    return JSON.parse(document.getElementById('page-data')?.textContent || 'null');
  } catch {
    return null;
  }
}
