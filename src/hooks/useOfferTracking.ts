import { RefObject, useEffect, useRef, useState } from 'react';
import { Offer } from '../seo/prices';
import { OfferList, TrackedPhone, trackOffersView, trackPhoneView, trackSellClick } from '../services/analytics';

/** How long to wait for prices before counting the phone page view without one. */
const PRICE_WAIT = 2000;

/**
 * Counts, once each per visit to a phone's page, that it was opened and that its offers were seen.
 * Returns the function to call when Sell now is pressed.
 */
export function useOfferTracking(phone: TrackedPhone, offers: Offer[], bestPrice: number | undefined, section: RefObject<HTMLElement>) {
  const [waited, setWaited] = useState(false);
  const [offersInView, setOffersInView] = useState(false);
  const phoneSent = useRef(false);
  const offersSent = useRef(false);
  const hasOffers = offers.length > 0;

  useEffect(() => {
    const timer = setTimeout(() => setWaited(true), PRICE_WAIT);
    return () => clearTimeout(timer);
  }, []);

  // The offers count as seen once most of the first one is on screen, not just because the page has them further down
  useEffect(() => {
    const first = section.current?.querySelector('ol > li');
    if (!first || offersInView) return;
    const observer = new IntersectionObserver(([entry]) => entry.isIntersecting && setOffersInView(true), { threshold: 0.6 });
    observer.observe(first);
    return () => observer.disconnect();
  }, [section, hasOffers, offersInView]);

  // Runs after every change, so each event goes out with the prices on screen at that moment
  useEffect(() => {
    if (!phoneSent.current && (bestPrice || waited)) {
      phoneSent.current = true;
      trackPhoneView(phone, bestPrice);
    }
    if (phoneSent.current && !offersSent.current && offersInView && hasOffers) {
      offersSent.current = true;
      trackOffersView(phone, offers);
    }
  });

  return (offer: Offer, list: OfferList) => {
    // The bar along the bottom shows the best offer before the list is reached, so count that offer as the one seen
    if (!offersSent.current && list === 'bar') trackOffersView(phone, [offer], 'bar');
    trackSellClick(phone, offer, list === 'bar' ? 0 : offers.indexOf(offer), list);
  };
}
