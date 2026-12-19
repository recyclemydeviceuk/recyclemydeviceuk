import { CloudOff, Mail, MapPin, Phone, Unlock } from 'lucide-react';
import { Link } from 'react-router-dom';
import { FOOTER_CITIES, FOOTER_REGIONS } from '../data/footerPlaces';
import phoneNames from '../data/phoneNames.json';
import { brandPath, phoneGroups, shortName } from '../seo/phones';
import { placePath, PLACES_PATH } from '../seo/places';
import Logo from './Logo';

const QUICK_LINKS = [
  { to: '/', label: 'Home' },
  { to: '/sell-your-phone', label: 'Sell Your Phone' },
  { to: '/how-it-works', label: 'How It Works' },
  { to: '/track-order', label: 'Track Your Order' },
  { to: '/reviews', label: 'Reviews' },
  { to: '/guides', label: 'Guides' },
  { to: '/blog', label: 'Blog' },
  { to: '/faqs', label: 'FAQs' },
  { to: '/contact', label: 'Contact Us' },
  { to: '/become-a-seller', label: 'Become a Seller' },
];

// The checks that stop an order being held up, first and easy to spot
const BEFORE_YOU_SELL = [
  { to: '/guides/icloud-removal-guide', label: 'iCloud Removal Guide', icon: CloudOff },
  { to: '/guides/unlock-your-phone', label: 'Unlocking Your Phone', icon: Unlock },
];
const MORE_GUIDES = [
  { to: '/guides/wipe-iphone-before-selling', label: 'Wipe an iPhone' },
  { to: '/guides/wipe-samsung-galaxy-before-selling', label: 'Wipe a Samsung' },
  { to: '/guides/find-imei-number', label: 'Find your IMEI' },
  { to: '/guides', label: 'All guides' },
];

// One column per maker: the full list first, then each series
const GROUPS = phoneGroups(phoneNames);
const PHONE_COLUMNS = GROUPS.filter((group) => group.kind === 'brand').map((brand) => ({
  title: `Sell ${shortName(brand.name)}`,
  links: [
    { to: brandPath(brand.brand), label: 'All models' },
    ...GROUPS.filter((group) => group.kind === 'series' && group.brand === brand.brand).map((series) => ({
      to: `/sell/${series.slug}`,
      label: shortName(series.name).replace(/ series$/, ''),
    })),
  ],
}));

const linkClass = 'inline-flex min-h-8 items-center text-sm text-ink-600 transition-colors hover:text-brand-700';

function LinkGrid({ title, links, className }: { title: string; links: { to: string; label: string }[]; className: string }) {
  return (
    <div>
      <h2 className="mb-3 text-base font-bold text-ink-1000">{title}</h2>
      <ul className={`grid gap-x-6 ${className}`}>
        {links.map((link) => (
          <li key={link.to}>
            <Link to={link.to} className={linkClass}>
              {link.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

const placeLinks = (places: [string, string][]) => places.map(([label, slug]) => ({ to: placePath(slug), label }));

export default function Footer() {
  return (
    <footer className="mt-16 px-3 pb-0 sm:mt-24 sm:px-4">
      <div className="mx-auto max-w-site">
        <div className="rounded-4xl border border-ink-200 bg-ink-100 px-6 py-10 sm:rounded-5xl sm:px-10 sm:py-14 lg:px-14">
          <div className="grid gap-10 sm:grid-cols-2 xl:grid-cols-[1.15fr,1.2fr,1.15fr,1.3fr] xl:gap-8">
            {/* Brand */}
            <div>
              <Link to="/" aria-label="Recycle My Device home">
                <Logo className="h-16 w-auto" />
              </Link>
              <p className="mt-4 max-w-xs text-sm leading-relaxed text-ink-600">
                The UK&apos;s trusted phone recycling comparison service. Compare offers from verified recyclers and
                get paid fast, with free postage on every order.
              </p>
              <div className="mt-6 flex items-center gap-3">
                <a
                  href="tel:03301234567"
                  aria-label="Call us"
                  className="flex h-10 w-10 items-center justify-center rounded-full border border-ink-200 bg-white text-ink-1000 transition-colors hover:border-brand"
                >
                  <Phone className="h-4 w-4" />
                </a>
                <a
                  href="mailto:support@recyclemydevice.co.uk"
                  aria-label="Email us"
                  className="flex h-10 w-10 items-center justify-center rounded-full border border-ink-200 bg-white text-ink-1000 transition-colors hover:border-brand"
                >
                  <Mail className="h-4 w-4" />
                </a>
              </div>
            </div>

            <LinkGrid title="Links" links={QUICK_LINKS} className="grid-cols-2" />

            <div>
              <h2 className="mb-3 text-base font-bold text-ink-1000">Before you sell</h2>
              <ul className="space-y-2">
                {BEFORE_YOU_SELL.map(({ to, label, icon: Icon }) => (
                  <li key={to}>
                    <Link
                      to={to}
                      className="group flex items-center gap-3 rounded-2xl border border-ink-200 bg-white px-3 py-2.5 text-sm font-semibold text-ink-1000 transition-colors hover:border-brand"
                    >
                      <span className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full bg-brand-50 text-brand-700 transition-colors group-hover:bg-brand group-hover:text-white">
                        <Icon aria-hidden="true" className="h-4 w-4" />
                      </span>
                      {label}
                    </Link>
                  </li>
                ))}
              </ul>
              <ul className="mt-3">
                {MORE_GUIDES.map((link) => (
                  <li key={link.to}>
                    <Link to={link.to} className={linkClass}>
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Contact */}
            <div>
              <h2 className="mb-4 text-base font-bold text-ink-1000">Contact</h2>
              <ul className="space-y-3 text-sm text-ink-600">
                <li className="flex items-center gap-3">
                  <Phone className="h-4 w-4 flex-shrink-0 text-ink-1000" />
                  <a href="tel:03301234567" className="transition-colors hover:text-brand-700">
                    0330 123 4567
                  </a>
                </li>
                <li className="flex items-center gap-3">
                  <Mail className="h-4 w-4 flex-shrink-0 text-ink-1000" />
                  <a
                    href="mailto:support@recyclemydevice.co.uk"
                    className="break-all transition-colors hover:text-brand-700"
                  >
                    support@recyclemydevice.co.uk
                  </a>
                </li>
                <li className="flex items-start gap-3">
                  <MapPin className="mt-0.5 h-4 w-4 flex-shrink-0 text-ink-1000" />
                  <span>123 Green Street, London, EC1A 1BB</span>
                </li>
              </ul>
            </div>
          </div>

          {/* Phones and places: every series, region and major city is one click from any page */}
          <div className="mt-10 grid gap-10 border-t border-ink-200 pt-10 sm:grid-cols-2 lg:grid-cols-4 lg:gap-8">
            {PHONE_COLUMNS.map((column) => (
              <LinkGrid key={column.title} title={column.title} links={column.links} className="grid-cols-2" />
            ))}
            <LinkGrid
              title="Sell by region"
              links={[...placeLinks(FOOTER_REGIONS), { to: PLACES_PATH, label: 'All UK locations' }]}
              className="grid-cols-2"
            />
            <LinkGrid title="Sell by city" links={placeLinks(FOOTER_CITIES)} className="grid-cols-2" />
          </div>

          <div className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-ink-200 pt-6 text-sm text-ink-600 sm:flex-row">
            <p>© {new Date().getFullYear()} Recycle My Device. All rights reserved.</p>
            <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2">
              <Link to="/privacy-policy" className="transition-colors hover:text-brand-700">
                Privacy Policy
              </Link>
              <Link to="/terms-and-conditions" className="transition-colors hover:text-brand-700">
                Terms &amp; Conditions
              </Link>
            </div>
          </div>
        </div>

        {/* Oversized wordmark */}
        <div aria-hidden="true" className="select-none overflow-hidden">
          <p className="giant-wordmark -mb-[0.18em] whitespace-nowrap text-center text-[12.5vw] font-extrabold leading-none tracking-tighter xl:text-[150px]">
            recyclemydevice
          </p>
        </div>
      </div>
    </footer>
  );
}
