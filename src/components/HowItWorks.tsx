const STEPS = [
  { title: 'Search your phone', description: 'Type your model name and pick the storage, network and condition.' },
  { title: 'Compare offers', description: 'See what UK recyclers will pay and choose the offer you like.' },
  { title: 'Send it free', description: 'Post your phone with a free prepaid label or postage pack.' },
  { title: 'Get paid', description: 'Once your phone is checked, payment goes straight to you.' },
];

/** Four-step strip on the home page. */
export default function HowItWorks() {
  return (
    <section className="site-container py-14 sm:py-20" aria-labelledby="how-it-works-strip">
      <h2 id="how-it-works-strip" className="section-title">
        How it works
      </h2>
      <ol className="mt-8 grid gap-x-8 gap-y-8 sm:grid-cols-2 lg:grid-cols-4">
        {STEPS.map((step, index) => (
          <li key={step.title} className="border-t border-night-700 pt-5">
            <span className="text-sm font-medium text-brand">{index + 1}</span>
            <h3 className="mt-2 text-base font-semibold text-white">{step.title}</h3>
            <p className="mt-1.5 text-sm leading-relaxed text-night-300">{step.description}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
