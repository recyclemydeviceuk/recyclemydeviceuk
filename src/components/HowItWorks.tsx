import { Banknote, PackageCheck, Scale, Search } from 'lucide-react';

const STEPS = [
  {
    icon: Search,
    title: 'Search your device',
    description: 'Type your phone’s model name to find it in seconds.',
  },
  {
    icon: Scale,
    title: 'Compare offers',
    description: 'See live quotes from trusted UK recyclers and pick the best one.',
  },
  {
    icon: PackageCheck,
    title: 'Send it free',
    description: 'Post your phone with a free prepaid label or postage pack.',
  },
  {
    icon: Banknote,
    title: 'Get paid fast',
    description: 'Once your phone is checked, payment goes straight to you.',
  },
];

/** Four-step strip shown under the home hero. */
export default function HowItWorks() {
  return (
    <section className="site-container relative py-14 sm:py-20" aria-labelledby="how-it-works-strip">
      <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <span className="eyebrow">How it works</span>
          <h2 id="how-it-works-strip" className="section-title mt-4">
            Sold in four <span className="text-gradient">easy steps</span>
          </h2>
        </div>
        <p className="max-w-sm text-sm leading-relaxed text-night-400 sm:text-base">
          No haggling and no hidden fees. Pick an offer, post your phone for free and get paid.
        </p>
      </div>

      <ol className="relative mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {/* Connector line on desktop */}
        <span
          aria-hidden="true"
          className="absolute left-8 right-8 top-[52px] hidden h-px bg-gradient-to-r from-brand/0 via-brand/40 to-brand/0 lg:block"
        />
        {STEPS.map((step, index) => {
          const Icon = step.icon;
          return (
            <li
              key={step.title}
              className="group relative overflow-hidden rounded-3xl border border-white/[0.07] bg-gradient-to-b from-white/[0.05] to-white/[0.01] p-6 transition-colors duration-300 hover:border-brand/30"
            >
              <span
                aria-hidden="true"
                className="pointer-events-none absolute -right-2 -top-6 font-display text-[110px] font-bold leading-none text-white/[0.03] transition-colors duration-300 group-hover:text-brand/[0.08]"
              >
                {index + 1}
              </span>
              <span className="relative flex h-14 w-14 items-center justify-center rounded-2xl border border-brand/25 bg-night-950 text-brand shadow-[0_0_30px_rgba(197,237,136,0.12)] transition-all duration-300 group-hover:bg-brand group-hover:text-night-950">
                <Icon className="h-6 w-6" />
              </span>
              <p className="relative mt-6 text-xs font-semibold uppercase tracking-[0.14em] text-night-500">
                Step {index + 1}
              </p>
              <h3 className="relative mt-1.5 text-lg font-bold leading-snug text-white">{step.title}</h3>
              <p className="relative mt-2 text-sm leading-relaxed text-night-400">{step.description}</p>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
