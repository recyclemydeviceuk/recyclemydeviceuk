import { BadgeCheck, Headphones, Search, Star } from 'lucide-react';
import OfferPreview, { OfferPreviewProps } from './OfferPreview';

const REASONS = [
  {
    icon: Search,
    title: 'Compare in seconds',
    description: 'Search your model once and see every recycler’s offer side by side, no form-filling site after site.',
  },
  {
    icon: BadgeCheck,
    title: 'Only verified recyclers',
    description: 'Every recycler is reviewed and approved by our team before their prices appear on the site.',
  },
  {
    icon: Star,
    title: 'Real customer reviews',
    description: 'Ratings come from customers who completed an order, so you can choose with confidence.',
  },
  {
    icon: Headphones,
    title: 'Help when you need it',
    description: 'Our UK support team is on hand by phone and email if you have a question about your sale.',
  },
];

/** "Why choose us" — stacked reason cards beside a live price comparison. */
export default function WhySellWithUs({ devices, prices }: OfferPreviewProps) {
  return (
    <section className="site-container py-14 sm:py-20" aria-labelledby="why-choose-us">
      <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
        <div>
          <h2 id="why-choose-us" className="section-title">
            Why Choose Recycle My Device?
          </h2>
          <p className="mt-3 max-w-lg text-ink-600">
            We do the legwork of finding who will pay the most for your phone, so you can sell it in minutes.
          </p>

          <div className="mt-8 space-y-3">
            {REASONS.map(({ icon: Icon, title, description }) => (
              <div key={title} className="card flex gap-4 p-5 transition-colors hover:border-brand">
                <span className="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-full bg-brand-100 text-brand-700">
                  <Icon className="h-5 w-5" />
                </span>
                <div>
                  <h3 className="font-bold text-ink-1000">{title}</h3>
                  <p className="mt-1 text-sm leading-relaxed text-ink-600">{description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <OfferPreview devices={devices} prices={prices} />
      </div>
    </section>
  );
}
