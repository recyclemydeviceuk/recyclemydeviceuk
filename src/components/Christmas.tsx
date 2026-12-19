import { Gift } from 'lucide-react';
import { Link } from 'react-router-dom';

/*
 * The Christmas touch on the home page. It is always in the page but only shows while <html> has the "festive" class,
 * which the small script in index.html adds until 5 January. After that this file, the two christmas-*.webp photos
 * and the script can be deleted.
 *
 * Photos from Unsplash, free to use under the Unsplash License.
 */

export function ChristmasTag() {
  return (
    <p className="mb-4 hidden items-center gap-2 rounded-full bg-brand-100 px-3.5 py-2 text-[13px] font-semibold sm:px-4 sm:text-sm text-brand-700 festive:inline-flex">
      <Gift aria-hidden="true" className="h-4 w-4" />
      New phone for Christmas? Sell the old one.
    </p>
  );
}

/** A banner under the first section, with two real Christmas photos. */
export function ChristmasBanner() {
  return (
    <div className="site-container hidden pb-12 festive:block sm:pb-16">
      <div className="grid overflow-hidden rounded-4xl bg-brand-50 lg:grid-cols-[1fr,1.35fr] lg:rounded-5xl">
        <div className="order-2 flex flex-col justify-center p-6 sm:p-10 lg:order-1 lg:p-12">
          <h2 className="text-2xl font-bold leading-tight tracking-tight text-ink-1000 sm:text-4xl">
            Got a new phone for Christmas?
          </h2>
          <p className="mt-3 max-w-md text-ink-600 sm:text-lg">
            Turn the old one into money before the new year. Compare offers, post it free and get paid by bank transfer.
          </p>
          <div className="mt-6">
            <Link to="/sell-your-phone" className="btn-accent h-12 px-6">
              Get a quote
            </Link>
          </div>
        </div>
        <div className="order-1 grid h-56 grid-cols-[1fr] gap-2 p-2 sm:h-80 sm:grid-cols-[1fr,2fr] lg:order-2 lg:h-[22rem] lg:gap-3 lg:p-3">
          <img
            src="/images/home/christmas-gift.webp"
            alt="A wrapped Christmas present held up in front of fairy lights"
            width={900}
            height={1350}
            loading="lazy"
            className="hidden h-full w-full rounded-3xl object-cover sm:block lg:rounded-4xl"
          />
          <img
            src="/images/home/christmas-phone.webp"
            alt="A phone wrapped with a red bow on a white blanket, with pine branches and fairy lights"
            width={1600}
            height={1067}
            loading="lazy"
            className="h-full w-full rounded-3xl object-cover lg:rounded-4xl"
          />
        </div>
      </div>
    </div>
  );
}
