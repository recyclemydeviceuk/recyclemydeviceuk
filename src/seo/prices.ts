import type { RecyclerOffer } from '../data/offer';
import { recyclerLogo } from '../data/recyclerLogos';

export const CONDITIONS = ['New', 'Working', 'Broken'] as const;
export type Condition = (typeof CONDITIONS)[number];

/** The condition most phones are in. Pages show its prices first. */
export const USUAL_CONDITION: Condition = 'Working';

export const CONDITION_MEANING: Record<Condition, string> = {
  New: 'Like new, no signs of use',
  Working: 'Works perfectly, with no chips, dents or cracks',
  Broken: 'Cracked, chipped, dented or faulty, but still turns on',
};

export interface RecycleScore {
  average: number;
  count: number;
}

/** A recycler's score on a public review site. An admin copies it from there, and it links back so it can be checked. */
export interface OutsideRating extends RecycleScore {
  source: string;
  url: string;
}

/** What one recycler pays for one phone. */
export interface RecyclerPrices {
  id: string;
  name: string;
  city: string;
  logo: string;
  /** Selling points the recycler wrote, such as "Same day payment" */
  usps: string[];
  /** Recycle Score: the average of its approved reviews. Null until it has one. */
  score: RecycleScore | null;
  outsideRating?: OutsideRating;
  /** How fast it pays, how long it holds a price, its return fee and postage. Empty until the recycler sets them. */
  offer?: RecyclerOffer;
  /** Whether it has published its own terms. */
  hasTerms?: boolean;
  /** storage -> condition (lower case) -> price */
  storage: Record<string, Record<string, number>>;
}

export type PriceList = RecyclerPrices[];

export interface ApiPricing {
  recycler: {
    id: string;
    name: string;
    city?: string;
    logo?: string;
    usps?: string[];
    score?: RecycleScore | null;
    outsideRating?: OutsideRating;
    offer?: RecyclerOffer;
    hasTerms?: boolean;
  };
  storagePricing: { storage: string; conditions: Record<string, number> }[];
}

const byStorage = (rows: ApiPricing['storagePricing']): RecyclerPrices['storage'] =>
  Object.fromEntries(
    rows.map(({ storage, conditions }) => [
      storage,
      Object.fromEntries(
        Object.entries(conditions)
          .filter(([, price]) => price > 0)
          .map(([condition, price]) => [condition.toLowerCase(), price]),
      ),
    ]),
  );

/** Keeps only what the pages show. Contact details in the reply are dropped here. */
export function toPriceList(pricing: ApiPricing[]): PriceList {
  return pricing
    .map(({ recycler, storagePricing }) => ({
      id: recycler.id,
      name: recycler.name.trim(),
      city: recycler.city?.trim() || '',
      logo: recyclerLogo(recycler.logo),
      usps: recycler.usps || [],
      score: recycler.score || null,
      ...(recycler.outsideRating && { outsideRating: recycler.outsideRating }),
      ...(recycler.offer && Object.keys(recycler.offer).length > 0 && { offer: recycler.offer }),
      ...(recycler.hasTerms && { hasTerms: true }),
      storage: byStorage(storagePricing),
    }))
    .sort((a, b) => a.name.localeCompare(b.name));
}

export interface Offer {
  price: number;
  recycler: RecyclerPrices;
}

/** Every recycler's price for one storage size and condition, best first. */
export function offersFor(list: PriceList | undefined, storage: string | undefined, condition: string): Offer[] {
  if (!storage) return [];
  return (list || [])
    .map((recycler) => ({ recycler, price: recycler.storage[storage]?.[condition.toLowerCase()] || 0 }))
    .filter(({ price }) => price > 0)
    .sort((a, b) => b.price - a.price);
}

export const bestPrice = (list: PriceList | undefined, storage: string | undefined, condition: string): Offer | null =>
  offersFor(list, storage, condition)[0] || null;

/** The most anyone pays for this phone: any storage, best condition. */
export function topPrice(list: PriceList | undefined): number {
  return Math.max(
    0,
    ...(list || []).flatMap((recycler) => Object.values(recycler.storage).flatMap((prices) => Object.values(prices))),
  );
}

export const pounds = (price: number) => `£${Math.round(price).toLocaleString('en-GB')}`;
