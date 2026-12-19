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
  /** What each condition means to this recycler, in its own words. Missing ones use CONDITION_DETAIL. */
  conditions?: Partial<Record<ConditionKey, string>>;
}

export const CONDITION_KEYS = ['new', 'good', 'poor', 'broken'] as const;
export type ConditionKey = (typeof CONDITION_KEYS)[number];
export const MAX_CONDITION_TEXT = 500;

/** Our standard wording for each condition, shown when a recycler has not written its own. */
export const CONDITION_DETAIL: Record<ConditionKey, string> = {
  new: 'Looks as if it has just come out of the box, with no scratches, scuffs or marks anywhere. It turns on and everything works, including the screen, cameras, buttons, speakers, charging and Face ID or fingerprint.',
  good: 'Light scratches or scuffs that you only notice up close are fine. The glass is not cracked, the phone turns on and everything works properly, including the screen, cameras, buttons, speakers and charging.',
  poor: 'Clear scratches, scuffs or small dents that you can see straight away, but no cracked glass. The phone turns on and everything still works properly.',
  broken: 'A cracked screen or back, a bent frame, or something that does not work, such as a camera, button, speaker or the charging port. The phone must still turn on.',
};

/** What a condition means to a recycler: its own words when it wrote some, otherwise ours. */
export function conditionText(offer: RecyclerOffer | undefined, condition: string) {
  const key = condition.trim().toLowerCase() as ConditionKey;
  const own = offer?.conditions?.[key]?.trim() || '';
  return { own: Boolean(own), text: own || CONDITION_DETAIL[key] || '' };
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
