import { ArrowRight, Lock, Menu, Phone, Search, ShoppingBag, X } from 'lucide-react';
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
  const [scrolled, setScrolled] = useState(false);

  const isHome = location.pathname === '/';

  // Close the mobile menu whenever the route changes.
  useEffect(() => {
    setMobileMenuOpen(false);
  }, [location.pathname]);

  // Firm up the glass once the page scrolls.
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const term = query.trim();
    navigate(term ? `/sell-your-phone?search=${encodeURIComponent(term)}` : '/sell-your-phone');
    setQuery('');
  };

  if (variant === 'minimal') {
    return (
      <header className="px-3 pt-3 sm:px-4 sm:pt-4">
        <div className="mx-auto flex h-16 max-w-site items-center justify-between rounded-full border border-white/[0.08] bg-night-900/80 px-5 backdrop-blur-xl sm:px-7">
          <Link to="/" className="flex items-center" aria-label="Recycle My Device home">
            <img src={LOGO_URL} alt="Recycle My Device" className="h-9 w-auto sm:h-10" />
          </Link>
          <span className="flex items-center gap-2 rounded-full border border-brand/25 bg-brand/10 px-3 py-1.5 text-xs font-semibold text-brand">
            <Lock className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Secure checkout</span>
          </span>
        </div>
      </header>
    );
  }

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `relative whitespace-nowrap rounded-full px-3.5 py-2 text-sm font-medium transition-colors ${
      isActive ? 'bg-white/[0.07] text-white' : 'text-night-300 hover:text-white'
    }`;

  const mobileLinkClass = ({ isActive }: { isActive: boolean }) =>
    `flex items-center justify-between rounded-2xl px-4 py-3 text-base font-medium transition-colors ${
      isActive ? 'bg-brand/10 text-brand' : 'text-night-100 hover:bg-white/[0.05]'
    }`;

  return (
    <header className="pointer-events-none sticky top-0 z-50 px-3 pt-3 sm:px-4 sm:pt-4">
      <div className="pointer-events-auto mx-auto max-w-site">
        <div
          className={`flex h-16 items-center justify-between gap-3 rounded-full border pl-4 pr-2.5 backdrop-blur-xl transition-all duration-300 sm:pl-6 sm:pr-3 ${
            scrolled || !isHome
              ? 'border-white/10 bg-night-900/80 shadow-[0_12px_40px_rgba(0,0,0,0.45)]'
              : 'border-white/[0.06] bg-night-900/40'
          }`}
        >
          {/* Logo */}
          <Link to="/" className="flex flex-shrink-0 items-center" aria-label="Recycle My Device home">
            <img src={LOGO_URL} alt="Recycle My Device" className="h-9 w-auto sm:h-10" />
          </Link>

          {/* Desktop navigation */}
          <nav className="hidden items-center gap-0.5 lg:flex">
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
                <label className="flex h-10 w-56 items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-4 text-sm transition-colors focus-within:border-brand/50 focus-within:bg-white/[0.06]">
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

            <a
              href="tel:08001234567"
              className="hidden h-10 items-center gap-2 rounded-full px-3 text-sm font-medium text-night-300 transition-colors hover:text-white md:flex"
            >
              <Phone className="h-4 w-4" />
              <span className="hidden 2xl:inline">0800 123 4567</span>
            </a>

            <button
              type="button"
              onClick={() => cartItem && navigate('/checkout')}
              className={`relative flex h-10 w-10 items-center justify-center rounded-full border border-white/10 bg-white/[0.04] text-night-100 transition-colors ${
                cartItem ? 'hover:border-brand/50 hover:text-brand' : 'cursor-default'
              }`}
              aria-label={cartItem ? 'Go to checkout (1 item)' : 'Basket is empty'}
            >
              <ShoppingBag className="h-[18px] w-[18px]" />
              {cartItem && (
                <span className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-brand text-[11px] font-bold text-night-950 ring-2 ring-night-900">
                  1
                </span>
              )}
            </button>

            <Link to="/sell-your-phone" className="btn-accent hidden h-10 px-5 sm:inline-flex">
              Get a quote
              <ArrowRight className="h-4 w-4" />
            </Link>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((open) => !open)}
              className="flex h-10 w-10 items-center justify-center rounded-full border border-white/10 text-white transition-colors hover:bg-white/[0.06] lg:hidden"
              aria-label="Toggle menu"
              aria-expanded={mobileMenuOpen}
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Mobile menu */}
        {mobileMenuOpen && (
          <div className="mt-2 animate-fade-up rounded-3xl border border-white/10 bg-night-900/95 p-3 shadow-lift backdrop-blur-xl lg:hidden">
            <form onSubmit={handleSearch} className="mb-2">
              <label className="flex h-12 items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-4 text-sm focus-within:border-brand/50">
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
            <nav className="flex flex-col">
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
