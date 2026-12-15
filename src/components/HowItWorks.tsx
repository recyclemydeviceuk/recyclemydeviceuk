import { ChevronRight } from 'lucide-react';

const STEPS = [
  {
    title: 'Search your device',
    description: 'Type your phone’s model name to find it in seconds.',
  },
  {
    title: 'Compare offers',
    description: 'See live quotes from trusted UK recyclers and pick the best one.',
  },
  {
    title: 'Send it free',
    description: 'Post your phone with a free prepaid label or postage pack.',
  },
  {
    title: 'Get paid fast',
    description: 'Once your phone is checked, payment goes straight to you.',
  },
];

/** Four-step strip shown under the home hero. */
export default function HowItWorks() {
  return (
    <section className="border-y border-ink-200 bg-white" aria-labelledby="how-it-works-strip">
      <h2 id="how-it-works-strip" className="sr-only">
        How it works
      </h2>
      <ol className="site-container grid py-8 sm:py-10 lg:grid-cols-4 lg:gap-6">
        {STEPS.map((step, index) => {
          const isLast = index === STEPS.length - 1;
          return (
            <li key={step.title} className={`relative flex gap-4 ${isLast ? '' : 'pb-7 lg:pb-0'} lg:pr-8`}>
              {/* Mobile: dashed connector between the numbers */}
              {!isLast && (
                <span
                  aria-hidden="true"
                  className="absolute bottom-0 left-[15px] top-9 border-l border-dashed border-ink-300 lg:hidden"
                />
              )}
              <span className="relative z-10 flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full border border-ink-300 bg-white text-sm font-semibold text-ink-1000">
                {index + 1}
              </span>
              <div>
                <h3 className="text-base font-bold leading-snug text-ink-1000 sm:text-lg">{step.title}</h3>
                <p className="mt-1 text-sm leading-relaxed text-ink-600">{step.description}</p>
              </div>
              {!isLast && (
                <ChevronRight
                  aria-hidden="true"
                  className="absolute right-0 top-1/2 hidden h-5 w-5 -translate-y-1/2 text-ink-400 lg:block"
                />
              )}
            </li>
          );
        })}
      </ol>
    </section>
  );
}
