import { Link } from 'react-router-dom';

const LOGO_URL =
  'https://res.cloudinary.com/dn2sab6qc/image/upload/v1770564631/recycle_my_device_transparent_z6ra8s.png';

const LINKS = [
  { to: '/sell-your-phone', label: 'Sell Your Phone' },
  { to: '/become-a-seller', label: 'Become a Seller' },
  { to: '/blog', label: 'Blog' },
  { to: '/contact', label: 'Contact' },
  { to: '/privacy-policy', label: 'Privacy' },
  { to: '/terms-and-conditions', label: 'Terms' },
];

export default function Footer() {
  return (
    <footer className="mt-16 border-t border-white/[0.07] sm:mt-24">
      <div className="site-container py-10 sm:py-12">
        <div className="flex flex-col gap-8 lg:flex-row lg:items-center lg:justify-between">
          <Link to="/" className="w-fit" aria-label="Recycle My Device home">
            <img src={LOGO_URL} alt="Recycle My Device" className="h-10 w-auto" />
          </Link>
          <nav aria-label="Footer" className="flex flex-wrap gap-x-8 gap-y-3">
            {LINKS.map((link) => (
              <Link key={link.to} to={link.to} className="text-sm text-night-300 transition-colors hover:text-brand">
                {link.label}
              </Link>
            ))}
          </nav>
        </div>
        <p className="mt-8 text-sm text-night-400">© {new Date().getFullYear()} Recycle My Device</p>
      </div>
    </footer>
  );
}
