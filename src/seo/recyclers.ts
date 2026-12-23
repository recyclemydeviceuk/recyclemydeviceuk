import type { RecyclerOffer } from '../data/offer';
import { bestPrice, PriceList, RecycleScore, USUAL_CONDITION } from './prices';

/** One recycler across the whole price list, for comparison pages. */
export interface RecyclerSummary {
  id: string;
  name: string;
  city: string;
  logo: string;
  score: RecycleScore | null;
  offer?: RecyclerOffer;
  /** How many phones it has a price for. */
  phones: number;
  /** For how many of them it pays the most, for the smallest size in working condition. */
  best: number;
}

interface PricedPhone {
  _id: string;
  storageOptions?: string[];
}

/** Compares recyclers on real prices. The one that wins most often is first. */
export function compareRecyclers(phones: PricedPhone[], prices: Record<string, PriceList>): RecyclerSummary[] {
  const all = new Map<string, RecyclerSummary>();
  phones.forEach((phone) => {
    const list = prices[phone._id] || [];
    list.forEach(({ id, name, city, logo, score, offer }) => {
      const entry = all.get(id) || { id, name, city, logo, score, ...(offer && { offer }), phones: 0, best: 0 };
      entry.phones += 1;
      all.set(id, entry);
    });
    const winner = bestPrice(list, phone.storageOptions?.[0], USUAL_CONDITION);
    const entry = winner && all.get(winner.recycler.id);
    if (entry) entry.best += 1;
  });
  return [...all.values()].sort((a, b) => b.best - a.best || b.phones - a.phones || a.name.localeCompare(b.name));
}
