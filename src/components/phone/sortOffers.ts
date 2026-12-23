import { PAY_PERIODS, PayPeriod } from '../../data/offer';
import { Offer } from '../../seo/prices';

export const OFFER_SORTS = {
  price: 'Highest price',
  pay: 'Fastest payment',
  rating: 'Best rated',
} as const;

export type OfferSort = keyof typeof OFFER_SORTS;

const PAY_ORDER = Object.keys(PAY_PERIODS) as PayPeriod[];

/** Same day first; a recycler that hasn't set a pay period goes last. */
const paySpeed = ({ recycler }: Offer) => {
  const index = PAY_ORDER.indexOf(recycler.offer?.payPeriod as PayPeriod);
  return index < 0 ? PAY_ORDER.length : index;
};

/** Judged on whichever score comes from more reviews. Recyclers without any go last. */
const rating = ({ recycler: { score, outsideRating } }: Offer) => {
  const best = outsideRating && outsideRating.count > (score?.count || 0) ? outsideRating : score;
  return best ? -(best.average * 1e6 + best.count) : 1;
};

/** The offers in the chosen order. Offers start highest price first, and ties stay that way. */
export function sortOffers(offers: Offer[], sort: OfferSort): Offer[] {
  if (sort === 'price') return offers;
  const key = sort === 'pay' ? paySpeed : rating;
  return [...offers].sort((a, b) => key(a) - key(b) || b.price - a.price);
}
