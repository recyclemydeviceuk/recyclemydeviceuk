import { Menu, ShoppingBag, X } from 'lucide-react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { useCart } from '../contexts/CartContext';

const LOGO_URL =
  'https://res.cloudinary.com/dn2sab6qc/image/upload/v1770564631/recycle_my_device_transparent_z6ra8s.png';

const NAV_LINKS = [
  { to: '/how-it-works', label: 'How It Works' },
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

  // Close the mobile menu whenever the route changes.
  useEffect(() => {
    setMobileMenuOpen(false);
  }, [location.pathname]);

  const logo = (
    <Link to="/" className="flex flex-shrink-0 items-center" aria-label="Recycle My Device home">
      <img src={LOGO_URL} alt="Recycle My Device" className="h-9 w-auto sm:h-10" />
    </Link>
  );

  if (variant === 'minimal') {
    return (
      <header className="border-b border-white/[0.07]">
        <div className="site-container flex h-[72px] items-center">{logo}</div>
      </header>
    );
  }

  return (
    <header className="sticky top-0 z-50 bg-night-950/80 backdrop-blur-xl">
      <div className="site-container flex h-[72px] items-center justify-between gap-4">
        {logo}

        <div className="flex items-center gap-3 sm:gap-4">
          <nav className="mr-4 hidden items-center gap-8 lg:flex">
            {NAV_LINKS.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                className={({ isActive }) =>
                  `text-sm font-medium transition-colors ${isActive ? 'text-brand' : 'text-night-200 hover:text-white'}`
                }
              >
                {link.label}
              </NavLink>
            ))}
          </nav>

          {/* Only shown once there is something to check out */}
          {cartItem && (
            <button
              type="button"
              onClick={() => navigate('/checkout')}
              className="relative flex h-11 w-11 items-center justify-center rounded-full text-night-100 transition-colors hover:text-brand"
              aria-label="Go to checkout (1 item)"
            >
              <ShoppingBag className="h-5 w-5" />
              <span className="absolute right-1.5 top-1.5 h-2.5 w-2.5 rounded-full bg-brand ring-2 ring-night-950" />
            </button>
          )}

          <Link to="/sell-your-phone" className="btn-accent hidden sm:inline-flex">
            Sell your phone
          </Link>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((open) => !open)}
            className="-mr-2 flex h-11 w-11 items-center justify-center text-white lg:hidden"
            aria-label="Toggle menu"
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </div>

      {mobileMenuOpen && (
        <div className="absolute inset-x-0 top-full border-b border-white/[0.07] bg-night-950 pb-6 lg:hidden">
          <nav className="site-container flex flex-col">
            {NAV_LINKS.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                className={({ isActive }) => `py-3.5 text-lg font-medium ${isActive ? 'text-brand' : 'text-white'}`}
              >
                {link.label}
              </NavLink>
            ))}
            <Link to="/sell-your-phone" className="btn-accent mt-4">
              Sell your phone
            </Link>
          </nav>
        </div>
      )}
    </header>
  );
}
