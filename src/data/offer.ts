// What a recycler promises next to every offer. The server keeps the same list in config/offer.js.

export const PAY_PERIODS = {
  same_day: 'Same day',
  next_day: 'Next day',
  '2_days': '2 days',
  '3_days': '3 days',
  '5_days': '5 days',
  '7_days': '7 days',
} as const;

export type PayPeriod = keyof typeof PAY_PERIODS;

export const PRICE_HELD_DAYS = [7, 10, 14, 21, 28] as const;

export interface RecyclerOffer {
  payPeriod?: PayPeriod;
  priceHeldDays?: number;
  /** £ to send the phone back if the customer turns down a revised offer. 0 is free. */
  returnFee?: number;
  postageLabel?: boolean;
  postagePack?: boolean;
}

export interface TermsSection {
  heading: string;
  body: string;
}

export interface RecyclerTerms {
  version: number;
  publishedAt: string;
  sections: TermsSection[];
}

/** "Paid same day", "Paid in 3 days" */
export const paidLabel = (period?: PayPeriod) => {
  if (!period || !PAY_PERIODS[period]) return '';
  if (period === 'same_day') return 'Paid same day';
  if (period === 'next_day') return 'Paid next day';
  return `Paid in ${PAY_PERIODS[period]}`;
};

export const returnLabel = (fee?: number) => (fee === undefined ? '' : fee === 0 ? 'Free' : `£${fee % 1 ? fee.toFixed(2) : fee}`);

/** The promises a recycler has set, as label and value pairs. */
export const offerFacts = (offer?: RecyclerOffer): [string, string][] =>
  [
    ['Pay period', offer?.payPeriod ? PAY_PERIODS[offer.payPeriod] : ''],
    ['Price held', offer?.priceHeldDays ? `${offer.priceHeldDays} days` : ''],
    ['Return if re-valued', returnLabel(offer?.returnFee)],
  ].filter((fact): fact is [string, string] => Boolean(fact[1]));
