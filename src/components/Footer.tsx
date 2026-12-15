import { Mail, MapPin, Phone } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { customerAPI } from '../services/api';
import { ApiResult } from '../services/apiTypes';

const LOGO_URL =
  'https://res.cloudinary.com/dn2sab6qc/image/upload/v1770564631/recycle_my_device_transparent_z6ra8s.png';

interface Brand {
  _id: string;
  name: string;
}

const QUICK_LINKS = [
  { to: '/sell-your-phone', label: 'Sell Your Phone' },
  { to: '/how-it-works', label: 'How It Works' },
  { to: '/blog', label: 'Blog' },
  { to: '/faqs', label: 'FAQs' },
  { to: '/contact', label: 'Contact Us' },
  { to: '/become-a-seller', label: 'Become a Seller' },
];

export default function Footer() {
  const [topBrands, setTopBrands] = useState<Brand[]>([]);

  useEffect(() => {
    const fetchBrands = async () => {
      try {
        const response = (await customerAPI.devices.getBrands()) as unknown as ApiResult<Brand[]>;
        if (response?.success && Array.isArray(response?.data)) {
          setTopBrands(response.data.slice(0, 4));
        }
      } catch (error) {
        console.error('Failed to fetch brands:', error);
      }
    };

    fetchBrands();
  }, []);

  const linkClass = 'text-sm text-ink-600 transition-colors hover:text-ink-1000';

  return (
    <footer className="mt-16 px-3 pb-0 sm:mt-24 sm:px-4">
      <div className="mx-auto max-w-site">
        <div className="rounded-4xl border border-ink-200 bg-ink-100 px-6 py-10 sm:rounded-5xl sm:px-10 sm:py-14 lg:px-14">
          <div className="grid gap-10 lg:grid-cols-[1.4fr,1fr,1fr,1.2fr]">
            {/* Brand */}
            <div>
              <Link to="/" aria-label="Recycle My Device home">
                <img src={LOGO_URL} alt="Recycle My Device" className="h-12 w-auto" />
              </Link>
              <p className="mt-4 max-w-xs text-sm leading-relaxed text-ink-600">
                The UK&apos;s trusted phone recycling comparison service. Compare offers from verified recyclers and
                get paid fast, with free postage on every order.
              </p>
              <div className="mt-6 flex items-center gap-3">
                <a
                  href="tel:03301234567"
                  aria-label="Call us"
                  className="flex h-10 w-10 items-center justify-center rounded-full border border-ink-200 bg-white text-ink-1000 transition-colors hover:border-ink-1000"
                >
                  <Phone className="h-4 w-4" />
                </a>
                <a
                  href="mailto:support@recyclemydevice.co.uk"
                  aria-label="Email us"
                  className="flex h-10 w-10 items-center justify-center rounded-full border border-ink-200 bg-white text-ink-1000 transition-colors hover:border-ink-1000"
                >
                  <Mail className="h-4 w-4" />
                </a>
              </div>
            </div>

            {/* Links */}
            <div>
              <h4 className="mb-4 text-base font-bold text-ink-1000">Links</h4>
              <ul className="space-y-3">
                {QUICK_LINKS.map((link) => (
                  <li key={link.to}>
                    <Link to={link.to} className={linkClass}>
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Brands */}
            <div>
              <h4 className="mb-4 text-base font-bold text-ink-1000">Popular Brands</h4>
              <ul className="space-y-3">
                {(topBrands.length > 0 ? topBrands : [{ _id: 'apple', name: 'Apple' }, { _id: 'samsung', name: 'Samsung' }]).map(
                  (brand) => (
                    <li key={brand._id}>
                      <Link to={`/sell-your-phone?brand=${encodeURIComponent(brand.name)}`} className={linkClass}>
                        Sell {brand.name}
                      </Link>
                    </li>
                  ),
                )}
                <li>
                  <Link to="/sell-your-phone" className={linkClass}>
                    All Phones
                  </Link>
                </li>
              </ul>
            </div>

            {/* Contact */}
            <div>
              <h4 className="mb-4 text-base font-bold text-ink-1000">Contact</h4>
              <ul className="space-y-3 text-sm text-ink-600">
                <li className="flex items-center gap-3">
                  <Phone className="h-4 w-4 flex-shrink-0 text-ink-1000" />
                  <a href="tel:03301234567" className="transition-colors hover:text-ink-1000">
                    0330 123 4567
                  </a>
                </li>
                <li className="flex items-center gap-3">
                  <Mail className="h-4 w-4 flex-shrink-0 text-ink-1000" />
                  <a
                    href="mailto:support@recyclemydevice.co.uk"
                    className="break-all transition-colors hover:text-ink-1000"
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

          <div className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-ink-200 pt-6 text-sm text-ink-600 sm:flex-row">
            <p>© {new Date().getFullYear()} Recycle My Device. All rights reserved.</p>
            <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2">
              <Link to="/privacy-policy" className="transition-colors hover:text-ink-1000">
                Privacy Policy
              </Link>
              <Link to="/terms-and-conditions" className="transition-colors hover:text-ink-1000">
                Terms &amp; Conditions
              </Link>
            </div>
          </div>
        </div>

        {/* Oversized faded wordmark */}
        <div aria-hidden="true" className="select-none overflow-hidden">
          <p className="giant-wordmark -mb-[0.18em] whitespace-nowrap text-center text-[12.5vw] font-extrabold leading-none tracking-tighter xl:text-[150px]">
            recyclemydevice
          </p>
        </div>
      </div>
    </footer>
  );
}
