import { Banknote, Layers, Leaf, Package, Scale, ShieldCheck } from 'lucide-react';

const POINTS = [
  {
    icon: Layers,
    title: 'Every offer in one place',
    description: 'Quotes from multiple UK recyclers on a single page, sorted so the best price is always first.',
  },
  {
    icon: Scale,
    title: 'Fair, transparent quotes',
    description:
      'Prices match the storage, network and condition you choose. If anything changes after inspection, you decide whether to accept the new offer.',
  },
  {
    icon: Package,
    title: 'Free postage',
    description: 'Print a free prepaid label at home or ask for a free postage pack to be sent to you.',
  },
  {
    icon: Banknote,
    title: 'Fast payment',
    description: 'Get paid within 24 hours of your phone being received and checked.',
  },
  {
    icon: ShieldCheck,
    title: 'Data wiped securely',
    description: 'All personal data is securely wiped to industry standards before your phone is reused.',
  },
  {
    icon: Leaf,
    title: 'Kinder to the planet',
    description: 'Selling your old phone keeps it in use for longer and helps reduce e-waste.',
  },
];

/** 3×2 grid of feature cards with lime icon chips. */
export default function WhatSetsUsApart() {
  return (
    <section className="relative py-14 sm:py-20" aria-labelledby="what-sets-us-apart">
      <div aria-hidden="true" className="bg-dots pointer-events-none absolute inset-0 opacity-40 [mask-image:radial-gradient(ellipse_60%_50%_at_50%_50%,#000,transparent)]" />
      <div className="site-container relative">
        <div className="mx-auto mb-12 max-w-2xl text-center">
          <span className="eyebrow">Our promise</span>
          <h2 id="what-sets-us-apart" className="section-title mt-4">
            What sets us <span className="text-gradient">apart</span>
          </h2>
          <p className="mt-4 text-night-400">Everything you need to sell your phone safely, for the best price.</p>
        </div>

        <div className="grid gap-px overflow-hidden rounded-4xl border border-white/[0.07] bg-white/[0.07] sm:grid-cols-2 lg:grid-cols-3">
          {POINTS.map(({ icon: Icon, title, description }) => (
            <div key={title} className="group relative bg-night-950 p-7 transition-colors duration-300 hover:bg-night-900 sm:p-8">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl border border-white/10 bg-white/[0.03] text-night-200 transition-all duration-300 group-hover:border-brand/40 group-hover:bg-brand/10 group-hover:text-brand">
                <Icon className="h-5 w-5" strokeWidth={1.75} />
              </span>
              <h3 className="mt-6 text-lg font-bold text-white">{title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-night-400">{description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
