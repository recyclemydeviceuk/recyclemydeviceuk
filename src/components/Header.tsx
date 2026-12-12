import { Lock, Menu, Phone, Search, ShoppingBag, X } from 'lucide-react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { useCart } from '../contexts/CartContext';

const LOGO_URL =
  'https://res.cloudinary.com/dn2sab6qc/image/upload/v1770564631/recycle_my_device_transparent_z6ra8s.png';

const NAV_LINKS = [
  { to: '/sell-your-phone', label: 'Sell Your Phone' },
  { to: '/how-it-works', label: 'How It Works' },
  { to: '/blog', label: 'Blog' },
  { to: '/faqs', label: 'FAQs' },
  { to: '/contact', label: 'Contact' },
];

interface HeaderProps {
  /** Checkout uses a stripped-back header with no navigation. */
  variant?: 'default' | 'minimal';
}

export default function Header({ variant = 'default' }: HeaderProps) {
  const navigate = useNavigate();
  const location = useLocation();
  const { cartItem } = useCart();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [query, setQuery] = useState('');

  const isHome = location.pathname === '/';

  // Close the mobile menu whenever the route changes.
  useEffect(() => {
    setMobileMenuOpen(false);
  }, [location.pathname]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const term = query.trim();
    navigate(term ? `/sell-your-phone?search=${encodeURIComponent(term)}` : '/sell-your-phone');
    setQuery('');
  };

  if (variant === 'minimal') {
    return (
      <header className="px-3 pt-3 sm:px-4 sm:pt-4">
        <div className="mx-auto flex h-16 max-w-site items-center justify-between rounded-full bg-ink-100 px-5 sm:px-7">
          <Link to="/" className="flex items-center" aria-label="Recycle My Device home">
            <img src={LOGO_URL} alt="Recycle My Device" className="h-9 w-auto sm:h-10" />
          </Link>
          <span className="flex items-center gap-2 text-sm font-medium text-ink-600">
            <Lock className="h-4 w-4" />
            <span className="hidden sm:inline">Secure checkout</span>
          </span>
        </div>
      </header>
    );
  }

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `whitespace-nowrap rounded-full px-3 py-2 text-sm font-medium transition-colors ${
      isActive ? 'text-accent-700' : 'text-white hover:text-accent-600'
    }`;

  return (
    <header className="pointer-events-none sticky top-0 z-50 px-3 pt-3 sm:px-4 sm:pt-4">
      <div className="pointer-events-auto mx-auto max-w-site">
        <div className="flex h-16 items-center justify-between gap-3 rounded-full bg-black pl-4 pr-2.5 shadow-lift sm:pl-6 sm:pr-3">
          {/* Logo */}
          <Link to="/" className="flex flex-shrink-0 items-center" aria-label="Recycle My Device home">
            <img src={LOGO_URL} alt="Recycle My Device" className="h-9 w-auto sm:h-10" />
          </Link>

          {/* Desktop navigation */}
          <nav className="hidden items-center gap-1 lg:flex">
            {NAV_LINKS.map((link) => (
              <NavLink key={link.to} to={link.to} className={navLinkClass}>
                {link.label}
              </NavLink>
            ))}
          </nav>

          {/* Right actions */}
          <div className="flex items-center gap-2">
            {!isHome && (
              <form onSubmit={handleSearch} className="hidden xl:block">
                <label className="flex h-11 w-56 items-center gap-2 rounded-full bg-ink-900 px-4 text-sm text-white focus-within:ring-2 focus-within:ring-accent-700">
                  <Search className="h-4 w-4 flex-shrink-0 text-ink-400" />
                  <input
                    type="search"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Search device"
                    className="w-full bg-transparent text-white placeholder:text-ink-400 focus:outline-none"
                    aria-label="Search devices"
                  />
                </label>
              </form>
            )}

            <a
              href="tel:08001234567"
              className="hidden h-11 items-center gap-2 rounded-full px-3 text-sm font-medium text-white transition-colors hover:text-accent-600 md:flex"
            >
              <Phone className="h-4 w-4" />
              <span className="hidden 2xl:inline">0800 123 4567</span>
            </a>

            <button
              type="button"
              onClick={() => cartItem && navigate('/checkout')}
              className={`relative flex h-11 w-11 items-center justify-center rounded-full bg-ink-900 text-white transition-colors ${
                cartItem ? 'hover:bg-ink-800' : 'cursor-default'
              }`}
              aria-label={cartItem ? 'Go to checkout (1 item)' : 'Basket is empty'}
            >
              <ShoppingBag className="h-5 w-5" />
              {cartItem && (
                <span className="absolute -right-0.5 -top-0.5 flex h-5 w-5 items-center justify-center rounded-full bg-accent-700 text-[11px] font-bold text-ink-1000">
                  1
                </span>
              )}
            </button>

            <Link to="/sell-your-phone" className="btn-accent hidden h-11 px-5 sm:inline-flex">
              Get a quote
            </Link>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((open) => !open)}
              className="flex h-11 w-11 items-center justify-center rounded-full text-white transition-colors hover:bg-ink-900 lg:hidden"
              aria-label="Toggle menu"
              aria-expanded={mobileMenuOpen}
            >
              {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>

        {/* Mobile menu */}
        {mobileMenuOpen && (
          <div className="mt-2 rounded-3xl bg-black p-3 shadow-lift lg:hidden">
            <form onSubmit={handleSearch} className="mb-2">
              <label className="flex h-12 items-center gap-2 rounded-full bg-ink-900 px-4 text-sm text-white">
                <Search className="h-4 w-4 flex-shrink-0 text-ink-400" />
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search device"
                  className="w-full bg-transparent text-white placeholder:text-ink-400 focus:outline-none"
                  aria-label="Search devices"
                />
              </label>
            </form>
            <nav className="flex flex-col">
              <NavLink
                to="/"
                end
                className={({ isActive }) =>
                  `rounded-2xl px-4 py-3 text-base font-medium ${isActive ? 'bg-ink-900 text-accent-700' : 'text-white hover:bg-ink-900'}`
                }
              >
                Home
              </NavLink>
              {NAV_LINKS.map((link) => (
                <NavLink
                  key={link.to}
                  to={link.to}
                  className={({ isActive }) =>
                    `rounded-2xl px-4 py-3 text-base font-medium ${isActive ? 'bg-ink-900 text-accent-700' : 'text-white hover:bg-ink-900'}`
                  }
                >
                  {link.label}
                </NavLink>
              ))}
              <NavLink
                to="/become-a-seller"
                className={({ isActive }) =>
                  `rounded-2xl px-4 py-3 text-base font-medium ${isActive ? 'bg-ink-900 text-accent-700' : 'text-white hover:bg-ink-900'}`
                }
              >
                Become a Seller
              </NavLink>
            </nav>
            <div className="mt-2 grid grid-cols-2 gap-2">
              <a href="tel:08001234567" className="btn-outline h-12 border-ink-800 bg-transparent text-white hover:border-white">
                <Phone className="h-4 w-4" />
                Call us
              </a>
              <Link to="/sell-your-phone" className="btn-accent h-12">
                Get a quote
              </Link>
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
