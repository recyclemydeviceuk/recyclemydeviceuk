import { ArrowRight, BadgeCheck, Headphones, Search, Star, Truck, Zap } from 'lucide-react';
import { Link } from 'react-router-dom';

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

/** "Why choose us" bento: a lime feature card beside four reason cards. */
export default function WhySellWithUs() {
  return (
    <section className="site-container py-14 sm:py-20" aria-labelledby="why-choose-us">
      <div className="grid gap-4 lg:grid-cols-4 lg:grid-rows-2">
        {/* Feature card */}
        <div className="relative flex min-h-[380px] flex-col overflow-hidden rounded-4xl bg-brand p-7 text-night-950 sm:p-10 lg:col-span-2 lg:row-span-2">
          <div aria-hidden="true" className="absolute -bottom-24 -right-16 h-80 w-80 rounded-full bg-white/40 blur-3xl" />
          <div
            aria-hidden="true"
            className="absolute -bottom-10 -right-6 select-none font-display text-[260px] font-extrabold leading-none text-night-950/[0.07] sm:text-[320px]"
          >
            £
          </div>
          <span className="relative inline-flex w-fit items-center gap-2 rounded-full bg-night-950/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.14em]">
            Why choose us
          </span>
          <h2 id="why-choose-us" className="relative mt-5 max-w-md font-display text-4xl font-bold leading-[1.05] tracking-tight sm:text-5xl">
            More money for your phone, less hassle.
          </h2>
          <p className="relative mt-4 max-w-md text-base leading-relaxed text-night-800">
            We do the legwork of finding who will pay the most for your phone, so you can sell it in minutes.
          </p>
          <div className="relative mt-auto flex flex-wrap items-center gap-3 pt-8">
            <Link
              to="/sell-your-phone"
              className="inline-flex items-center gap-2 rounded-full bg-night-950 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-night-800"
            >
              Get my quote <ArrowRight className="h-4 w-4" />
            </Link>
            <span className="inline-flex items-center gap-2 rounded-full border border-night-950/15 px-4 py-2.5 text-sm font-semibold">
              <Zap className="h-4 w-4" /> Paid fast
            </span>
            <span className="inline-flex items-center gap-2 rounded-full border border-night-950/15 px-4 py-2.5 text-sm font-semibold">
              <Truck className="h-4 w-4" /> Free postage
            </span>
          </div>
        </div>

        {REASONS.map(({ icon: Icon, title, description }) => (
          <div
            key={title}
            className="group relative overflow-hidden rounded-4xl border border-white/[0.07] bg-gradient-to-b from-white/[0.05] to-white/[0.01] p-6 transition-colors duration-300 hover:border-brand/30 sm:p-7"
          >
            <div
              aria-hidden="true"
              className="glow-lime absolute -right-16 -top-16 h-48 w-48 opacity-0 transition-opacity duration-500 group-hover:opacity-60"
            />
            <span className="relative flex h-12 w-12 items-center justify-center rounded-2xl bg-brand/10 text-brand ring-1 ring-brand/20">
              <Icon className="h-5 w-5" />
            </span>
            <h3 className="relative mt-6 text-lg font-bold text-white">{title}</h3>
            <p className="relative mt-2 text-sm leading-relaxed text-night-400">{description}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
