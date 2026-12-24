import { useState } from 'react';
import { Link } from 'react-router-dom';
import { picture } from '../data/pictures';

const GUIDES = {
  iPhone: [
    { title: 'Back it up', detail: 'Settings, your name, iCloud, iCloud Backup, then Back Up Now.' },
    { title: 'Sign out of Apple', detail: 'Settings, your name, Sign Out. This also turns off Find My.' },
    { title: 'Erase it', detail: 'Settings, General, Transfer or Reset iPhone, Erase All Content and Settings.' },
    { title: 'Take out the SIM', detail: 'Remove your SIM card, as it can’t be returned.' },
  ],
  Samsung: [
    { title: 'Back it up', detail: 'Settings, Accounts and backup, then Back up data.' },
    { title: 'Remove your accounts', detail: 'Settings, Accounts and backup, Manage accounts. Remove Google and Samsung.' },
    { title: 'Erase it', detail: 'Settings, General management, Reset, Factory data reset.' },
    { title: 'Take out the cards', detail: 'Remove your SIM and any memory card, as they can’t be returned.' },
  ],
};

type Guide = keyof typeof GUIDES;

/** Photo plus a short checklist for wiping a phone before posting it. */
export default function PreparePhone() {
  const [guide, setGuide] = useState<Guide>('iPhone');

  return (
    <section className="bg-ink-100 py-16 sm:py-24" aria-labelledby="prepare-phone">
      <div className="site-container grid items-center gap-8 lg:grid-cols-2 lg:gap-16">
        <img
          {...picture('/images/home/phone-reset.webp', '(min-width: 1024px) 560px, 100vw')}
          alt="A freshly reset phone showing the Hello screen"
          loading="lazy"
          className="aspect-[4/3] w-full rounded-4xl object-cover lg:aspect-[12/13]"
        />

        <div>
          <h2 id="prepare-phone" className="section-title">
            Four things to do before you post it
          </h2>
          <p className="mt-3 max-w-lg text-ink-600 sm:text-lg">
            When the welcome screen comes back, your data is off the phone and it’s ready to go.
          </p>

          <div className="mt-7 flex gap-2" role="group" aria-label="Choose your phone">
            {(Object.keys(GUIDES) as Guide[]).map((name) => (
              <button
                key={name}
                type="button"
                onClick={() => setGuide(name)}
                aria-pressed={guide === name}
                className={`pill ${guide === name ? 'pill-on' : 'pill-off'}`}
              >
                {name}
              </button>
            ))}
          </div>

          <ol className="mt-6 space-y-3">
            {GUIDES[guide].map(({ title, detail }, index) => (
              <li key={title} className="flex gap-4 rounded-2xl bg-white p-4 sm:p-5">
                <span className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-full bg-brand text-sm font-bold text-white">
                  {index + 1}
                </span>
                <div>
                  <h3 className="font-bold text-ink-1000">{title}</h3>
                  <p className="mt-0.5 text-sm leading-relaxed text-ink-600">{detail}</p>
                </div>
              </li>
            ))}
          </ol>

          <Link
            to={guide === 'iPhone' ? '/guides/wipe-iphone-before-selling' : '/guides/wipe-samsung-galaxy-before-selling'}
            className="link-underline mt-6 inline-block text-sm"
          >
            Read the full guide
          </Link>
        </div>
      </div>
    </section>
  );
}
