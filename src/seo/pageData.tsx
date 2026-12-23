import { createContext, ReactNode, useContext, useEffect, useState } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { BlogArticle, BlogPost } from '../data/blog';
import { FAQCategory } from '../data/faqs';
import { CatalogueDevice } from '../services/catalogue';
import { ReviewsData } from '../services/reviews';
import { PhoneDetails, SiteInfo, SitePage } from './managed';
import { PriceList } from './prices';
import { PlacePage } from './places';
import { RecyclerSummary } from './recyclers';

/** Facts put inside each page by the server, so it is complete before any request is made. */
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
  /** The phones an article links to. */
  phones?: CatalogueDevice[];
  /** What the panel says about this phone. */
  details?: PhoneDetails;
  /** The landing page, or the team's changes to this page. */
  managed?: SitePage;
  recyclers?: RecyclerSummary[];
  site?: SiteInfo;
  /** When the local details were last checked, for example "16 December 2026" */
  updated?: string;
  /** Where this address has moved to. */
  moved?: string;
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

interface CurrentPage {
  path: string;
  /** Null until it has loaded. */
  data: PageData | null;
  /** The website has no page at this address, or it couldn't be loaded. */
  missing: boolean;
  site: SiteInfo | null;
}

const CurrentPageContext = createContext<CurrentPage>({ path: '/', data: null, missing: false, site: null });

// Pages with nothing for search engines, so there is nothing to load for them
const PRIVATE = /^\/(checkout|counter-offer|order-confirmation|panel|phone|recycler|review|review-recycler)(\/|$)/;
const loaded = new Map<string, PageData>();
const plainPath = (pathname: string) => pathname.replace(/\/+$/, '') || '/';

/** Knows the data for whichever page is open. The first page arrives with its data; the next ones fetch theirs. */
export function CurrentPageProvider({ children }: { children: ReactNode }) {
  const path = plainPath(useLocation().pathname);
  const first = useContext(PageDataContext);
  const [reply, setReply] = useState<{ path: string; data: PageData | null } | null>(null);
  const known = (first?.path === path ? first : loaded.get(path)) || null;

  useEffect(() => {
    if (known || PRIVATE.test(path)) return;
    let cancelled = false;
    fetch(`/data${path === '/' ? '/home' : path}.json`)
      .then((response) => {
        if (!response.ok || !response.headers.get('content-type')?.includes('json')) throw new Error('Not found');
        return response.json();
      })
      .then((data: PageData) => {
        loaded.set(path, data);
        if (!cancelled) setReply({ path, data });
      })
      .catch(() => !cancelled && setReply({ path, data: null }));
    return () => {
      cancelled = true;
    };
  }, [path, known]);

  const data = known || (reply?.path === path ? reply.data : null);
  const missing = !data && reply?.path === path;
  const site = data?.site || first?.site || null;

  if (data?.moved) return <Navigate to={data.moved} replace />;
  return <CurrentPageContext.Provider value={{ path, data, missing, site }}>{children}</CurrentPageContext.Provider>;
}

export const useCurrentPage = () => useContext(CurrentPageContext);

/** The team's changes to the page that is open, if they made any. */
export const useManagedPage = () => useCurrentPage().data?.managed || null;

export function readBuiltPageData(): PageData | null {
  try {
    return JSON.parse(document.getElementById('page-data')?.textContent || 'null');
  } catch {
    return null;
  }
}
