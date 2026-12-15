import { Check } from 'lucide-react';
import { ReactNode } from 'react';

const LOGO_URL =
  'https://res.cloudinary.com/dn2sab6qc/image/upload/v1770564631/recycle_my_device_transparent_z6ra8s.png';

const COPY = {
  recycler: {
    eyebrow: 'Recycler portal',
    title: 'Your trade-in desk, all in one place.',
    text: 'Manage the devices you buy, respond to orders and keep your prices competitive.',
    points: ['Live orders and counter-offers', 'Set prices for every model you accept', 'Reviews from real customers'],
  },
  admin: {
    eyebrow: 'Admin console',
    title: 'Run Recycle My Device from one dashboard.',
    text: 'Manage the catalogue, orders, recyclers and site content.',
    points: ['Orders and customer details', 'Recycler approvals and metrics', 'Devices, pricing options and content'],
  },
};

interface AuthShellProps {
  variant: 'recycler' | 'admin';
  children: ReactNode;
}

/** Split-screen frame for the recycler and admin sign-in pages. */
export default function AuthShell({ variant, children }: AuthShellProps) {
  const copy = COPY[variant];

  return (
    <div className="relative min-h-screen bg-night-950 lg:grid lg:grid-cols-[1.05fr,1fr]">
      {/* Brand panel */}
      <aside className="relative hidden overflow-hidden border-r border-white/[0.06] p-12 lg:flex lg:flex-col lg:justify-between xl:p-16">
        <div aria-hidden="true" className="bg-grid absolute inset-0" />
        <div aria-hidden="true" className="glow-lime absolute -left-40 -top-40 h-[620px] w-[620px] opacity-80" />
        <div aria-hidden="true" className="glow-lime absolute -bottom-60 -right-40 h-[520px] w-[520px] opacity-40" />

        <a href="/" className="relative w-fit" aria-label="Recycle My Device home">
          <img src={LOGO_URL} alt="Recycle My Device" className="h-12 w-auto" />
        </a>

        <div className="relative max-w-lg">
          <span className="eyebrow">{copy.eyebrow}</span>
          <h1 className="mt-6 font-display text-5xl font-bold leading-[1.04] tracking-tight text-white xl:text-6xl">
            {copy.title}
          </h1>
          <p className="mt-5 text-lg leading-relaxed text-night-300">{copy.text}</p>
          <ul className="mt-10 space-y-4">
            {copy.points.map((point) => (
              <li key={point} className="flex items-center gap-3 text-night-100">
                <span className="flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-full bg-brand text-night-950">
                  <Check className="h-4 w-4" strokeWidth={3} />
                </span>
                {point}
              </li>
            ))}
          </ul>
        </div>

        <p className="relative text-sm text-night-500">© {new Date().getFullYear()} Recycle My Device</p>
      </aside>

      {/* Form side */}
      <main className="relative flex min-h-screen items-center justify-center overflow-hidden px-4 py-10 sm:px-8">
        <div aria-hidden="true" className="glow-lime absolute -right-48 -top-48 h-[480px] w-[480px] opacity-40 lg:opacity-20" />
        <div className="relative w-full max-w-md">
          <a href="/" className="mb-8 flex justify-center lg:hidden" aria-label="Recycle My Device home">
            <img src={LOGO_URL} alt="Recycle My Device" className="h-11 w-auto" />
          </a>
          {children}
        </div>
      </main>
    </div>
  );
}
