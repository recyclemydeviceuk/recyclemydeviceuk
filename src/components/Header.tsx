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
      <header className="border-b border-night-800 bg-night-950">
        <div className="site-container flex h-16 items-center justify-between">
          <Link to="/" className="flex items-center" aria-label="Recycle My Device home">
            <Logo />
          </Link>
          <span className="flex items-center gap-2 text-sm text-night-300">
            <Lock className="h-4 w-4" />
            Secure checkout
          </span>
        </div>
      </header>
    );
  }

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `whitespace-nowrap text-sm font-medium transition-colors ${isActive ? 'text-brand' : 'text-night-200 hover:text-white'}`;

  const mobileLinkClass = ({ isActive }: { isActive: boolean }) =>
    `block border-b border-night-800 py-3.5 text-base font-medium ${isActive ? 'text-brand' : 'text-night-100'}`;

  return (
    <header className="sticky top-0 z-50 border-b border-night-800 bg-night-950">
      <div className="site-container flex h-16 items-center justify-between gap-6">
        {/* Logo */}
        <Link to="/" className="flex flex-shrink-0 items-center" aria-label="Recycle My Device home">
          <Logo />
        </Link>

        {/* Desktop navigation */}
        <nav className="hidden items-center gap-7 lg:flex">
          {NAV_LINKS.map((link) => (
            <NavLink key={link.to} to={link.to} className={navLinkClass}>
              {link.label}
            </NavLink>
          ))}
        </nav>

        {/* Right actions */}
        <div className="flex items-center gap-2">
          {!isHome && (
            <form onSubmit={handleSearch} className="mr-2 hidden xl:block">
              <label className="flex h-10 w-52 items-center gap-2 rounded-lg border border-night-700 px-3 text-sm focus-within:border-brand">
                <Search className="h-4 w-4 flex-shrink-0 text-night-400" />
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search your phone"
                  className="w-full bg-transparent text-white placeholder:text-night-500 focus:outline-none"
                  aria-label="Search devices"
                />
              </label>
            </form>
          )}

          <button
            type="button"
            onClick={() => cartItem && navigate('/checkout')}
            className={`relative flex h-10 w-10 items-center justify-center rounded-lg text-night-200 ${
              cartItem ? 'hover:bg-night-900 hover:text-white' : 'cursor-default'
            }`}
            aria-label={cartItem ? 'Go to checkout (1 item)' : 'Basket is empty'}
          >
            <ShoppingBag className="h-5 w-5" />
            {cartItem && (
              <span className="absolute right-0.5 top-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-brand text-[10px] font-bold text-night-950">
                1
              </span>
            )}
          </button>

          <Link to="/sell-your-phone" className="btn-accent hidden h-10 sm:inline-flex">
            Get a quote
          </Link>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((open) => !open)}
            className="flex h-10 w-10 items-center justify-center rounded-lg text-white hover:bg-night-900 lg:hidden"
            aria-label="Toggle menu"
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {mobileMenuOpen && (
        <div className="absolute inset-x-0 top-full max-h-[calc(100vh-4rem)] overflow-y-auto border-b border-night-800 bg-night-950 lg:hidden">
          <div className="site-container py-4">
            <form onSubmit={handleSearch} className="mb-2">
              <label className="flex h-12 items-center gap-2 rounded-lg border border-night-700 px-4 text-base focus-within:border-brand">
                <Search className="h-4 w-4 flex-shrink-0 text-night-400" />
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search your phone"
                  className="w-full bg-transparent text-white placeholder:text-night-500 focus:outline-none"
                  aria-label="Search devices"
                />
              </label>
            </form>
            <nav>
              <NavLink to="/" end className={mobileLinkClass}>
                Home
              </NavLink>
              {NAV_LINKS.map((link) => (
                <NavLink key={link.to} to={link.to} className={mobileLinkClass}>
                  {link.label}
                </NavLink>
              ))}
              <NavLink to="/become-a-seller" className={mobileLinkClass}>
                Become a Seller
              </NavLink>
            </nav>
            <div className="mt-4 grid grid-cols-2 gap-3">
              <a href="tel:08001234567" className="btn-outline h-12">
                <Phone className="h-4 w-4" />
                Call us
              </a>
              <Link to="/sell-your-phone" className="btn-accent h-12">
                Get a quote
              </Link>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
