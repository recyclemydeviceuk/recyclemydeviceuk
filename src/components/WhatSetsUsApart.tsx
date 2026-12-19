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
    description: 'Each recycler shows how fast it pays, from the same day your phone is checked.',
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

/** 3×2 grid of bordered feature cards, each led by a solid green icon. */
export default function WhatSetsUsApart() {
  return (
    <section className="site-container py-14 sm:py-20" aria-labelledby="what-sets-us-apart">
      <div className="mx-auto mb-10 max-w-2xl text-center">
        <h2 id="what-sets-us-apart" className="section-title">
          What Sets Us Apart
        </h2>
        <p className="mt-3 text-ink-600">Everything you need to sell your phone safely, for the best price.</p>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3">
        {POINTS.map(({ icon: Icon, title, description }) => (
          <div key={title} className="card p-6 sm:p-7">
            <span className="flex h-12 w-12 items-center justify-center rounded-full bg-brand text-white">
              <Icon aria-hidden="true" className="h-6 w-6" />
            </span>
            <h3 className="mt-5 text-lg font-bold text-ink-1000">{title}</h3>
            <p className="mt-2 text-sm leading-relaxed text-ink-600">{description}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
