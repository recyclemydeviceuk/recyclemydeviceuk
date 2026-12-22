import { Offer } from '../seo/prices';
import { shortName, slugify } from '../seo/phones';

/*
 * GA4 ecommerce events for the selling journey:
 * view_item (phone page) > view_item_list (offers seen) > select_item (Sell now) > begin_checkout (checkout opened).
 * The Google tag in index.html sends them on. generate_lead is not sent from here: GA4 makes it itself from the
 * order confirmation page view, so sending it too would count every order twice.
 * Only the phone, the recycler and the price are sent, never anything about the customer.
 */

declare global {
  interface Window {
    gtag?: (command: 'event', name: string, params: Record<string, unknown>) => void;
  }
}

const CURRENCY = 'GBP';

/** Where an offer was shown: the list on the phone page, or the best price that follows along the bottom on phones. */
export const OFFER_LISTS = {
  offers: { item_list_id: 'recycler_offers', item_list_name: 'Recycler offers' },
  bar: { item_list_id: 'best_offer_bar', item_list_name: 'Best offer bar' },
} as const;

export type OfferList = keyof typeof OFFER_LISTS;

export interface TrackedPhone {
  name: string;
  brand?: string;
  category?: string;
  storage: string;
  condition: string;
  network: string;
}

const send = (event: string, params: Record<string, unknown>) => {
  try {
    window.gtag?.('event', event, params);
  } catch {
    // Tracking must never get in the way of a sale
  }
};

/** Drops empty values, so GA4 shows "(not set)" rather than a blank or "undefined". */
const filled = (values: Record<string, unknown>) =>
  Object.fromEntries(Object.entries(values).filter(([, value]) => value !== undefined && value !== ''));

/** The phone as a GA4 item. The recycler goes in "affiliation", GA4's own field for who supplies an item. */
const toItem = (phone: TrackedPhone, offer: { recycler?: string; price?: number; index?: number } = {}) =>
  filled({
    item_id: slugify(phone.name),
    item_name: shortName(phone.name),
    item_brand: phone.brand,
    item_category: phone.category,
    item_variant: [phone.storage, phone.condition, phone.network].filter(Boolean).join(', '),
    affiliation: offer.recycler,
    price: offer.price,
    index: offer.index,
    quantity: 1,
  });

/** A customer opened a phone's page. The price is the highest offer for the options shown, when there is one. */
export function trackPhoneView(phone: TrackedPhone, price?: number) {
  send('view_item', {
    ...filled({ currency: CURRENCY, value: price, phone_model: shortName(phone.name) }),
    items: [toItem(phone, { price })],
  });
}

/** A customer saw the recyclers' offers for a phone. */
export function trackOffersView(phone: TrackedPhone, offers: Offer[], list: OfferList = 'offers') {
  send('view_item_list', {
    ...OFFER_LISTS[list],
    currency: CURRENCY,
    phone_model: shortName(phone.name),
    items: offers.map(({ recycler, price }, index) => toItem(phone, { recycler: recycler.name, price, index })),
  });
}

const CHECKOUT_SENT = 'recyclemydevice_checkout_tracked';

/** A customer pressed Sell now. */
export function trackSellClick(phone: TrackedPhone, { recycler, price }: Offer, index: number, list: OfferList = 'offers') {
  try {
    sessionStorage.removeItem(CHECKOUT_SENT); // a new choice starts a new checkout
  } catch {
    // Private browsing can block storage
  }
  send('select_item', {
    ...OFFER_LISTS[list],
    currency: CURRENCY,
    value: price,
    phone_model: shortName(phone.name),
    recycler_name: recycler.name,
    items: [toItem(phone, { recycler: recycler.name, price, index })],
  });
}

/** The checkout opened for a chosen offer. Counted once per choice, so refreshing the page doesn't count again. */
export function trackCheckoutStart(phone: TrackedPhone, recycler: string, price: number) {
  try {
    if (sessionStorage.getItem(CHECKOUT_SENT)) return;
    sessionStorage.setItem(CHECKOUT_SENT, '1');
  } catch {
    // Private browsing can block storage
  }
  send('begin_checkout', {
    currency: CURRENCY,
    value: price,
    phone_model: shortName(phone.name),
    recycler_name: recycler,
    items: [toItem(phone, { recycler, price })],
  });
}
