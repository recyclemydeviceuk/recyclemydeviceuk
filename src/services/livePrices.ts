import { useEffect, useState } from 'react';
import { ApiPricing, PriceList, toPriceList } from '../seo/prices';
import { pricingAPI } from './api';
import { ApiResult } from './apiTypes';

/** Price lists by phone id. */
export type AllPrices = Record<string, PriceList>;

let request: Promise<AllPrices> | null = null;

/** Every phone's prices in one request, shared by the whole visit. */
export function getLivePrices(): Promise<AllPrices> {
  if (!request) {
    request = pricingAPI
      .getAllPrices()
      .then((response) => {
        const result = response as unknown as ApiResult<{ deviceId: string; pricing: ApiPricing[] }[]>;
        return Object.fromEntries((result.data || []).map(({ deviceId, pricing }) => [deviceId, toPriceList(pricing)]));
      })
      .catch((error) => {
        request = null; // let the next page try again
        throw error;
      });
  }
  return request;
}

/** Starts with the prices built into the page, then swaps in today's. */
export function useLivePrices(built?: AllPrices): AllPrices {
  const [live, setLive] = useState<AllPrices | null>(null);

  useEffect(() => {
    let cancelled = false;
    getLivePrices()
      .then((prices) => !cancelled && Object.keys(prices).length > 0 && setLive(prices))
      .catch(() => undefined); // the built-in prices stay on screen
    return () => {
      cancelled = true;
    };
  }, []);

  return live || built || {};
}
