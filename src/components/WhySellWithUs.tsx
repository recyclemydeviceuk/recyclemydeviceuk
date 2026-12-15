import { Check } from 'lucide-react';
import { Link } from 'react-router-dom';

const REASONS = ['Verified UK recyclers', 'Free postage', 'Your data securely wiped'];

/** Closing lime card: why sell here, and one button to start. */
export default function WhySellWithUs() {
  return (
    <section className="site-container py-8 sm:py-12" aria-labelledby="why-choose-us">
      <div className="flex flex-col gap-10 rounded-4xl bg-brand px-7 py-12 text-night-950 sm:px-14 sm:py-16 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h2 id="why-choose-us" className="max-w-lg font-display text-4xl font-bold leading-[1.05] tracking-tight sm:text-5xl">
            More money for your phone, less hassle
          </h2>
          <Link
            to="/sell-your-phone"
            className="mt-8 inline-flex h-12 items-center rounded-full bg-night-950 px-7 text-sm font-semibold text-white transition-colors hover:bg-night-800 focus:outline-none focus-visible:ring-4 focus-visible:ring-night-950/30"
          >
            Sell your phone
          </Link>
        </div>
        <ul className="space-y-4 text-lg font-medium lg:pr-6">
          {REASONS.map((reason) => (
            <li key={reason} className="flex items-center gap-3">
              <Check className="h-5 w-5 flex-shrink-0" strokeWidth={3} />
              {reason}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
