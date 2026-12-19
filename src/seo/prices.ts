import type { RecyclerOffer } from '../data/offer';

export const CONDITIONS = ['New', 'Good', 'Poor', 'Broken'] as const;
export type Condition = (typeof CONDITIONS)[number];

export const CONDITION_MEANING: Record<Condition, string> = {
  New: 'Like new, no signs of use',
  Good: 'Minor scratches, fully working',
  Poor: 'Visible wear, still fully working',
  Broken: 'Cracked or damaged, but still turns on',
};

export interface RecycleScore {
  average: number;
  count: number;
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
  /** How fast it pays, how long it holds a price, its return fee and postage. Empty until the recycler sets them. */
  offer?: RecyclerOffer;
  /** Whether it has published its own terms. */
  hasTerms?: boolean;
  /** storage -> condition (lower case) -> price, for unlocked phones */
  storage: StoragePrices;
  /** The same for other networks, only where the recycler set a price of its own. */
  networks?: Record<string, StoragePrices>;
  /** Networks the recycler doesn't buy. */
  networksOff?: string[];
}

type StoragePrices = Record<string, Record<string, number>>;

export const UNLOCKED = 'Unlocked';

export type PriceList = RecyclerPrices[];

export interface ApiPricing {
  recycler: { id: string; name: string; city?: string; logo?: string; usps?: string[]; score?: RecycleScore | null; offer?: RecyclerOffer; hasTerms?: boolean };
  storagePricing: { storage: string; network?: string; conditions: Record<string, number> }[];
  networksOff?: string[];
}

const byStorage = (rows: ApiPricing['storagePricing']): StoragePrices =>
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
    .map(({ recycler, storagePricing, networksOff = [] }) => {
      const locked = [...new Set(storagePricing.map(({ network }) => network || UNLOCKED))].filter((name) => name !== UNLOCKED);
      return {
        id: recycler.id,
        name: recycler.name.trim(),
        city: recycler.city?.trim() || '',
        logo: recycler.logo || '',
        usps: recycler.usps || [],
        score: recycler.score || null,
        ...(recycler.offer && Object.keys(recycler.offer).length > 0 && { offer: recycler.offer }),
        ...(recycler.hasTerms && { hasTerms: true }),
        storage: byStorage(storagePricing.filter(({ network }) => !network || network === UNLOCKED)),
        ...(locked.length > 0 && {
          networks: Object.fromEntries(
            locked.map((name) => [name, byStorage(storagePricing.filter(({ network }) => network === name))]),
          ),
        }),
        ...(networksOff.length > 0 && { networksOff }),
      };
    })
    .sort((a, b) => a.name.localeCompare(b.name));
}

export interface Offer {
  price: number;
  recycler: RecyclerPrices;
}

/** What one recycler pays. A network it has no price for gets its unlocked price, unless it doesn't buy that network. */
function priceFrom(recycler: RecyclerPrices, storage: string, condition: string, network: string): number {
  if (recycler.networksOff?.includes(network)) return 0;
  const key = condition.toLowerCase();
  return recycler.networks?.[network]?.[storage]?.[key] || recycler.storage[storage]?.[key] || 0;
}

/** Every recycler's price for one storage size, condition and network, best first. */
export function offersFor(
  list: PriceList | undefined,
  storage: string | undefined,
  condition: string,
  network = UNLOCKED,
): Offer[] {
  if (!storage) return [];
  return (list || [])
    .map((recycler) => ({ recycler, price: priceFrom(recycler, storage, condition, network) }))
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
