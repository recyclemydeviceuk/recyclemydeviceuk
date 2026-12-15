import { Link } from 'react-router-dom';
import Header from '../components/Header';
import Footer from '../components/Footer';
import PageIntro from '../components/PageIntro';

const STEPS = [
  {
    title: 'Find your phone',
    description: 'Search for your model, then choose its storage and condition.',
  },
  {
    title: 'Choose an offer',
    description: 'Compare what UK recyclers will pay and pick the one you like.',
  },
  {
    title: 'Post it and get paid',
    description: 'Send it with our free prepaid label. Once it’s checked, the money goes to your bank.',
  },
];

const CHECKLIST = [
  'Back up and factory reset your phone',
  'Sign out of iCloud, Google or Samsung',
  'Take out your SIM and memory card',
  'Keep your proof of postage until you’re paid',
];

export default function HowItWorks() {
  return (
    <div className="min-h-screen bg-night-950">
      <Header />

      <main>
        <PageIntro title="How it works" />

        <ol className="site-container mt-12 sm:mt-16">
          {STEPS.map((step, index) => (
            <li
              key={step.title}
              className="grid gap-3 border-t border-white/[0.08] py-8 sm:grid-cols-[5rem,1fr,1.3fr] sm:items-baseline sm:gap-8 sm:py-10"
            >
              <span className="font-display text-4xl font-bold text-brand">{index + 1}</span>
              <h2 className="text-2xl font-bold text-white sm:text-3xl">{step.title}</h2>
              <p className="text-lg leading-relaxed text-night-300">{step.description}</p>
            </li>
          ))}
        </ol>

        <section className="site-container py-12 sm:py-16" aria-labelledby="before-you-send">
          <div className="rounded-4xl border border-white/[0.07] bg-night-900 p-7 sm:p-12">
            <h2 id="before-you-send" className="text-2xl font-bold text-white sm:text-3xl">
              Before you post it
            </h2>
            <ul className="mt-6 grid list-disc gap-x-12 gap-y-3 pl-5 text-night-200 marker:text-brand sm:grid-cols-2">
              {CHECKLIST.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
        </section>

        <div className="site-container">
          <Link to="/sell-your-phone" className="btn-accent h-12 px-7">
            Sell your phone
          </Link>
        </div>
      </main>

      <Footer />
    </div>
  );
}
