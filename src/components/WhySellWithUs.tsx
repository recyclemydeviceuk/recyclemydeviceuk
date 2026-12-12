import { BadgeCheck, Headphones, Search, Star, Truck, Zap } from 'lucide-react';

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

/** "Why choose us" — stacked reason cards beside a pound-coin illustration. */
export default function WhySellWithUs() {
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
              <div key={title} className="card flex gap-4 p-5 transition-colors hover:border-ink-1000">
                <span className="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-full bg-accent-300 text-ink-1000">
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

        {/* Decorative coin */}
        <div aria-hidden="true" className="relative mx-auto flex aspect-square w-full max-w-[460px] items-center justify-center">
          <div className="absolute inset-0 rounded-full bg-[radial-gradient(circle_at_center,rgba(255,207,63,0.55)_0%,rgba(255,233,166,0.35)_40%,rgba(255,255,255,0)_70%)]" />
          <div className="absolute inset-[18%] rounded-full border border-dashed border-accent-700/60" />
          <div className="relative flex h-44 w-44 items-center justify-center rounded-full bg-gradient-to-br from-accent-500 via-accent-700 to-accent-900 shadow-[0_24px_48px_rgba(219,164,0,0.35),inset_0_-10px_0_rgba(0,0,0,0.08)] sm:h-56 sm:w-56">
            <div className="flex h-[82%] w-[82%] items-center justify-center rounded-full border-4 border-white/50">
              <span className="text-[88px] font-extrabold leading-none text-white drop-shadow-sm sm:text-[112px]">£</span>
            </div>
          </div>
          <div className="absolute left-0 top-[18%] flex items-center gap-2 rounded-full border border-ink-200 bg-white px-4 py-2.5 text-sm font-semibold text-ink-1000 shadow-soft sm:left-2">
            <Zap className="h-4 w-4 text-accent-900" /> Paid fast
          </div>
          <div className="absolute bottom-[16%] right-0 flex items-center gap-2 rounded-full border border-ink-200 bg-white px-4 py-2.5 text-sm font-semibold text-ink-1000 shadow-soft sm:right-2">
            <Truck className="h-4 w-4 text-accent-900" /> Free postage
          </div>
        </div>
      </div>
    </section>
  );
}
