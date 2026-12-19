import { useEffect, useState } from 'react';
import { RecyclerOffer, RecyclerTerms } from '../data/offer';
import { pricingAPI } from '../services/api';
import { ApiResult } from '../services/apiTypes';

export interface PublicTerms {
  recycler: { id: string; name: string; logo: string };
  offer: RecyclerOffer;
  terms: RecyclerTerms | null;
}

/** Loads one recycler's promises and terms: the newest, or the version a customer agreed to. */
export function usePublicTerms(recyclerId?: string, version?: number) {
  const [data, setData] = useState<PublicTerms | null>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    if (!recyclerId) return;
    let cancelled = false;
    setData(null);
    setFailed(false);
    pricingAPI
      .getRecyclerTerms(recyclerId, version)
      .then((response) => !cancelled && setData((response as ApiResult<PublicTerms>).data || null))
      .catch(() => !cancelled && setFailed(true));
    return () => {
      cancelled = true;
    };
  }, [recyclerId, version]);
  return { data, failed };
}

// The newest terms of each recycler, loaded once per visit
const newest = new Map<string, Promise<RecyclerTerms | null>>();
const getNewestTerms = (recyclerId: string) => {
  if (!newest.has(recyclerId)) {
    newest.set(
      recyclerId,
      pricingAPI
        .getRecyclerTerms(recyclerId)
        .then((response) => (response as ApiResult<PublicTerms>).data?.terms || null)
        .catch((error) => {
          newest.delete(recyclerId); // let the next page try again
          throw error;
        }),
    );
  }
  return newest.get(recyclerId)!;
};

/** A recycler's newest terms, shared by every row that shows them. Only asks when the recycler has some. */
export function useNewestTerms(recyclerId: string, hasTerms?: boolean) {
  const [terms, setTerms] = useState<RecyclerTerms | null>(null);
  const [state, setState] = useState<'loading' | 'ready' | 'failed'>(hasTerms ? 'loading' : 'ready');
  useEffect(() => {
    if (!hasTerms) {
      setTerms(null);
      setState('ready');
      return;
    }
    let cancelled = false;
    setState('loading');
    getNewestTerms(recyclerId)
      .then((found) => {
        if (cancelled) return;
        setTerms(found);
        setState('ready');
      })
      .catch(() => !cancelled && setState('failed'));
    return () => {
      cancelled = true;
    };
  }, [recyclerId, hasTerms]);
  return { terms, state };
}
