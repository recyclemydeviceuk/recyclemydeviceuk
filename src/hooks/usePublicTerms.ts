import { useEffect, useState } from 'react';
import { ConditionMeanings, RecyclerOffer, RecyclerTerms } from '../data/offer';
import { pricingAPI } from '../services/api';
import { ApiResult } from '../services/apiTypes';

export interface PublicTerms {
  recycler: { id: string; name: string; logo: string };
  offer: RecyclerOffer;
  terms: RecyclerTerms | null;
  /** What each condition means to us, for the ones the recycler hasn't described. */
  conditions?: ConditionMeanings;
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
