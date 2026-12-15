const STEPS = [
  { title: 'Find your phone', description: 'Search for your model and tell us its condition.' },
  { title: 'Choose an offer', description: 'See what UK recyclers will pay and pick the best.' },
  { title: 'Post it and get paid', description: 'Postage is free. Your money follows once it’s checked.' },
];

/** Three-step summary on the home page. */
export default function HowItWorks() {
  return (
    <section className="site-container py-16 sm:py-24" aria-labelledby="how-it-works-strip">
      <h2 id="how-it-works-strip" className="section-title">
        How it works
      </h2>

      <ol className="mt-10 grid gap-10 sm:mt-14 md:grid-cols-3 md:gap-12">
        {STEPS.map((step, index) => (
          <li key={step.title}>
            <span className="font-display text-5xl font-bold text-brand">{index + 1}</span>
            <h3 className="mt-5 text-xl font-bold text-white">{step.title}</h3>
            <p className="mt-2 max-w-xs leading-relaxed text-night-300">{step.description}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
