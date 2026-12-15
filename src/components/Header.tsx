import { Lock, Menu, Phone, Search, ShoppingBag, X } from 'lucide-react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { useCart } from '../contexts/CartContext';
import Logo from './Logo';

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
        <div className="mx-auto flex h-16 max-w-site items-center justify-between rounded-full border border-ink-200 bg-white px-5 sm:px-7">
          <Link to="/" className="flex items-center" aria-label="Recycle My Device home">
            <Logo className="h-10 w-auto sm:h-12" />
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
      isActive ? 'bg-brand-50 text-brand-700' : 'text-ink-1000 hover:text-brand-700'
    }`;

  return (
    <header className="pointer-events-none sticky top-0 z-50 px-3 pt-3 sm:px-4 sm:pt-4">
      <div className="pointer-events-auto mx-auto max-w-site">
        <div className="flex h-16 items-center justify-between gap-3 rounded-full border border-ink-200 bg-white pl-4 pr-2.5 shadow-lift sm:pl-6 sm:pr-3">
          {/* Logo */}
          <Link to="/" className="flex flex-shrink-0 items-center" aria-label="Recycle My Device home">
            <Logo className="h-10 w-auto sm:h-12" />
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
                <label className="flex h-11 w-56 items-center gap-2 rounded-full bg-ink-100 px-4 text-sm text-ink-1000 focus-within:ring-2 focus-within:ring-brand">
                  <Search className="h-4 w-4 flex-shrink-0 text-ink-500" />
                  <input
                    type="search"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Search device"
                    className="w-full bg-transparent text-ink-1000 placeholder:text-ink-500 focus:outline-none"
                    aria-label="Search devices"
                  />
                </label>
              </form>
            )}

            <a
              href="tel:08001234567"
              className="hidden h-11 items-center gap-2 rounded-full px-3 text-sm font-medium text-ink-1000 transition-colors hover:text-brand-700 md:flex"
            >
              <Phone className="h-4 w-4" />
              <span className="hidden 2xl:inline">0800 123 4567</span>
            </a>

            <button
              type="button"
              onClick={() => cartItem && navigate('/checkout')}
              className={`relative flex h-11 w-11 items-center justify-center rounded-full bg-ink-100 text-ink-1000 transition-colors ${
                cartItem ? 'hover:bg-brand-100 hover:text-brand-700' : 'cursor-default'
              }`}
              aria-label={cartItem ? 'Go to checkout (1 item)' : 'Basket is empty'}
            >
              <ShoppingBag className="h-5 w-5" />
              {cartItem && (
                <span className="absolute -right-0.5 -top-0.5 flex h-5 w-5 items-center justify-center rounded-full bg-brand-700 text-[11px] font-bold text-white">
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
              className="flex h-11 w-11 items-center justify-center rounded-full text-ink-1000 transition-colors hover:bg-ink-100 lg:hidden"
              aria-label="Toggle menu"
              aria-expanded={mobileMenuOpen}
            >
              {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>

        {/* Mobile menu */}
        {mobileMenuOpen && (
          <div className="mt-2 rounded-3xl border border-ink-200 bg-white p-3 shadow-lift lg:hidden">
            <form onSubmit={handleSearch} className="mb-2">
              <label className="flex h-12 items-center gap-2 rounded-full bg-ink-100 px-4 text-sm text-ink-1000">
                <Search className="h-4 w-4 flex-shrink-0 text-ink-500" />
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search device"
                  className="w-full bg-transparent text-ink-1000 placeholder:text-ink-500 focus:outline-none"
                  aria-label="Search devices"
                />
              </label>
            </form>
            <nav className="flex flex-col">
              <NavLink
                to="/"
                end
                className={({ isActive }) =>
                  `rounded-2xl px-4 py-3 text-base font-medium ${isActive ? 'bg-brand-50 text-brand-700' : 'text-ink-1000 hover:bg-ink-100'}`
                }
              >
                Home
              </NavLink>
              {NAV_LINKS.map((link) => (
                <NavLink
                  key={link.to}
                  to={link.to}
                  className={({ isActive }) =>
                    `rounded-2xl px-4 py-3 text-base font-medium ${isActive ? 'bg-brand-50 text-brand-700' : 'text-ink-1000 hover:bg-ink-100'}`
                  }
                >
                  {link.label}
                </NavLink>
              ))}
              <NavLink
                to="/become-a-seller"
                className={({ isActive }) =>
                  `rounded-2xl px-4 py-3 text-base font-medium ${isActive ? 'bg-brand-50 text-brand-700' : 'text-ink-1000 hover:bg-ink-100'}`
                }
              >
                Become a Seller
              </NavLink>
            </nav>
            <div className="mt-2 grid grid-cols-2 gap-2">
              <a href="tel:08001234567" className="btn-outline h-12">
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
