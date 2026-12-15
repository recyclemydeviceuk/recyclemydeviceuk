import { Banknote, BadgeCheck, Leaf, Package, Scale, ShieldCheck } from 'lucide-react';

const REASONS = [
  {
    icon: Scale,
    title: 'Best price first',
    description: 'Every recycler’s offer on one page, sorted so the highest is always at the top.',
  },
  {
    icon: BadgeCheck,
    title: 'Verified recyclers',
    description: 'Our team reviews and approves every recycler before their prices appear.',
  },
  {
    icon: Package,
    title: 'Free postage',
    description: 'Print a prepaid label at home or ask for a free postage pack.',
  },
  {
    icon: Banknote,
    title: 'Fast payment',
    description: 'Get paid within 24 hours of your phone being received and checked.',
  },
  {
    icon: ShieldCheck,
    title: 'Data wiped securely',
    description: 'Personal data is wiped to industry standards before your phone is reused.',
  },
  {
    icon: Leaf,
    title: 'Less e-waste',
    description: 'Selling your old phone keeps it in use for longer.',
  },
];

/** Reasons to sell here: heading on the left, plain list on the right. */
export default function WhySellWithUs() {
  return (
    <section className="site-container py-14 sm:py-20" aria-labelledby="why-choose-us">
      <div className="grid gap-10 lg:grid-cols-[1fr,2fr] lg:gap-16">
        <div>
          <h2 id="why-choose-us" className="section-title">
            Why sell with us
          </h2>
          <p className="mt-3 max-w-sm text-night-300">
            We find who will pay the most for your phone, so you can sell it in minutes.
          </p>
        </div>
        <ul className="grid gap-x-10 gap-y-9 sm:grid-cols-2">
          {REASONS.map(({ icon: Icon, title, description }) => (
            <li key={title} className="flex gap-4">
              <Icon className="mt-0.5 h-5 w-5 flex-shrink-0 text-brand" strokeWidth={1.75} />
              <div>
                <h3 className="text-base font-semibold text-white">{title}</h3>
                <p className="mt-1 text-sm leading-relaxed text-night-300">{description}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
