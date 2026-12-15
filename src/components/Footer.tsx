import { Link } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { customerAPI } from '../services/api';
import { ApiResult } from '../services/apiTypes';
import Logo from './Logo';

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

  const linkClass = 'text-sm text-night-300 transition-colors hover:text-white';
  const headingClass = 'mb-4 text-sm font-semibold text-white';

  return (
    <footer className="mt-16 border-t border-night-800 sm:mt-20">
      <div className="site-container">
        <div className="grid grid-cols-2 gap-10 py-12 sm:py-14 lg:grid-cols-[1.6fr,1fr,1fr,1.2fr]">
          <div className="col-span-2 lg:col-span-1">
            <Link to="/" className="inline-block" aria-label="Recycle My Device home">
              <Logo className="h-10 w-auto" />
            </Link>
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-night-300">
              Compare offers from verified UK phone recyclers, with free postage on every order.
            </p>
          </div>

          <div>
            <h4 className={headingClass}>Links</h4>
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

          <div>
            <h4 className={headingClass}>Brands</h4>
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
                  All phones
                </Link>
              </li>
            </ul>
          </div>

          <div className="col-span-2 lg:col-span-1">
            <h4 className={headingClass}>Contact</h4>
            <ul className="space-y-3">
              <li>
                <a href="tel:03301234567" className={linkClass}>
                  0330 123 4567
                </a>
              </li>
              <li>
                <a href="mailto:support@recyclemydevice.co.uk" className={`break-all ${linkClass}`}>
                  support@recyclemydevice.co.uk
                </a>
              </li>
              <li className="text-sm text-night-300">123 Green Street, London, EC1A 1BB</li>
            </ul>
          </div>
        </div>

        <div className="flex flex-col gap-3 border-t border-night-800 py-6 text-sm text-night-400 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} Recycle My Device. All rights reserved.</p>
          <div className="flex gap-6">
            <Link to="/privacy-policy" className="hover:text-white">
              Privacy
            </Link>
            <Link to="/terms-and-conditions" className="hover:text-white">
              Terms
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
