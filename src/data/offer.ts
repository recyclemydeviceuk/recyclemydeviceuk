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
  /** What each condition means to this recycler, in its own words. Missing ones use the admin's wording. */
  conditions?: Partial<Record<ConditionKey, string>>;
}

export const CONDITION_KEYS = ['new', 'working', 'broken'] as const;
export type ConditionKey = (typeof CONDITION_KEYS)[number];
export const MAX_CONDITION_TEXT = 500;

/** The most words a recycler can write for each condition, and under each heading of its terms. The server checks the same. */
export const MAX_WORDS = 50;
/** Words in a piece of text. List markers ("- ") don't count. */
export const wordCount = (text = '') =>
  text
    .replace(/^\s*[-•*]\s+/gm, '')
    .split(/\s+/)
    .filter(Boolean).length;

/** What each condition means, as the admin wrote it. Comes with the site, a recycler's terms and an order. */
export type ConditionMeanings = Partial<Record<ConditionKey, string>>;

/** Only used if that wording hasn't loaded. The server starts with the same text in config/conditions.js. */
const CONDITION_DETAIL: Record<ConditionKey, string> = {
  new: 'No scratches or marks at all, as if just out of the box. Everything works.',
  working: 'Your device must work perfectly, with no chips, dents or cracks. Signs of use are acceptable.',
  broken: 'Any chip, dent or crack, or something that does not work. It must still turn on.',
};

/** What a condition means to us. */
export const conditionMeaning = (meanings: ConditionMeanings | undefined, condition: string) => {
  const key = condition.trim().toLowerCase() as ConditionKey;
  return meanings?.[key] || CONDITION_DETAIL[key] || '';
};

/** What a condition means to a recycler: its own words when it wrote some, otherwise ours. */
export function conditionText(offer: RecyclerOffer | undefined, condition: string, meanings?: ConditionMeanings) {
  const key = condition.trim().toLowerCase() as ConditionKey;
  const own = offer?.conditions?.[key]?.trim() || '';
  return { own: Boolean(own), text: own || conditionMeaning(meanings, condition) };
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

/** Everything both panels load about one recycler's promises and terms. */
export interface SavedTerms {
  offer: RecyclerOffer;
  terms: RecyclerTerms | null;
  /** Our wording for each condition, from the admin. */
  conditions?: ConditionMeanings;
  history: { version: number; publishedAt: string }[];
}

/** "Paid same day", "Paid in 3 days" */
export const paidLabel = (period?: PayPeriod) => {
  if (!period || !PAY_PERIODS[period]) return '';
  if (period === 'same_day') return 'Paid same day';
  if (period === 'next_day') return 'Paid next day';
  return `Paid in ${PAY_PERIODS[period]}`;
};

/** How soon a recycler pays, for short offer cards: "Paid same day", or "Paid by bank transfer" when it hasn't said. */
export const payText = (offer?: RecyclerOffer) => paidLabel(offer?.payPeriod) || 'Paid by bank transfer';

export const returnLabel = (fee?: number) => (fee === undefined ? '' : fee === 0 ? 'Free' : `£${fee % 1 ? fee.toFixed(2) : fee}`);

/** How the customer can post the phone, both free. */
export const postageText = (offer?: RecyclerOffer) => {
  const label = offer?.postageLabel !== false;
  const pack = offer?.postagePack !== false;
  if (label && pack) return 'Free label or postage pack';
  return label ? 'Free label you print' : 'Free postage pack';
};

/** The promises a recycler has set, as label and value pairs. */
export const offerFacts = (offer?: RecyclerOffer): [string, string][] =>
  [
    ['Pay period', offer?.payPeriod ? PAY_PERIODS[offer.payPeriod] : ''],
    ['Price held', offer?.priceHeldDays ? `${offer.priceHeldDays} days` : ''],
    ['Return if re-valued', returnLabel(offer?.returnFee)],
  ].filter((fact): fact is [string, string] => Boolean(fact[1]));
