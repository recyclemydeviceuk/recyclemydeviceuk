import { useEffect, useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { deviceAPI } from '../services/api';
import { ApiResult } from '../services/apiTypes';
import { FALLBACK_DEVICE_IMAGE } from './DeviceCard';

interface BrandCard {
  name: string;
  image: string | null;
}

interface BrandShowcaseProps {
  brands: string[];
}

/** "Sell by brand" cards: brand name top-left, newest model peeking up from the bottom. */
export default function BrandShowcase({ brands }: BrandShowcaseProps) {
  const [cards, setCards] = useState<BrandCard[]>([]);

  useEffect(() => {
    if (brands.length === 0) return;
    let cancelled = false;

    const load = async () => {
      const results = await Promise.all(
        brands.map(async (name) => {
          try {
            const response = (await deviceAPI.getAllDevices({ brand: name, limit: 1 })) as unknown as ApiResult<
              { image?: string }[]
            >;
            const device = response?.success ? response.data?.[0] : null;
            return { name, image: device?.image || null };
          } catch {
            return { name, image: null };
          }
        }),
      );
      if (!cancelled) setCards(results);
    };

    load();
    return () => {
      cancelled = true;
    };
  }, [brands]);

  if (brands.length === 0) return null;

  const items: BrandCard[] = cards.length > 0 ? cards : brands.map((name) => ({ name, image: null }));

  return (
    <section className="site-container py-14 sm:py-20" aria-labelledby="sell-by-brand">
      <div className="mb-8 flex items-end justify-between gap-4">
        <div>
          <span className="eyebrow">Brands</span>
          <h2 id="sell-by-brand" className="section-title mt-4">
            Sell by <span className="text-gradient">brand</span>
          </h2>
          <p className="mt-3 text-night-400">Pick your phone’s maker to see every model we compare.</p>
        </div>
        <Link to="/sell-your-phone" className="link-underline hidden whitespace-nowrap text-sm sm:inline">
          View all phones
        </Link>
      </div>

      <div
        className={`grid grid-cols-2 gap-3 sm:gap-4 ${
          items.length >= 4 ? 'lg:grid-cols-4' : items.length === 3 ? 'lg:grid-cols-3' : ''
        }`}
      >
        {items.map((card) => (
          <Link
            key={card.name}
            to={`/sell-your-phone?brand=${encodeURIComponent(card.name)}`}
            className={`group relative flex h-56 flex-col overflow-hidden rounded-4xl border border-white/[0.07] bg-gradient-to-br from-white/[0.06] to-white/[0.01] p-5 transition-all duration-300 hover:border-brand/40 sm:h-72 sm:p-7 ${
              items.length <= 2 ? 'lg:h-80' : ''
            }`}
          >
            <div
              aria-hidden="true"
              className="glow-lime absolute bottom-[-30%] left-1/2 h-72 w-72 -translate-x-1/2 opacity-30 transition-opacity duration-500 group-hover:opacity-90"
            />
            <div className="relative flex items-start justify-between gap-3">
              <div>
                <h3 className="font-display text-2xl font-bold text-white sm:text-4xl">{card.name}</h3>
                <span className="mt-1 inline-block text-xs font-medium text-night-400 sm:text-sm">View every model</span>
              </div>
              <span className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full border border-white/10 text-white transition-all duration-300 group-hover:border-brand group-hover:bg-brand group-hover:text-night-950">
                <ArrowUpRight className="h-5 w-5" />
              </span>
            </div>
            <div
              className={`pointer-events-none absolute inset-x-0 -bottom-6 flex h-36 justify-center sm:-bottom-10 sm:h-52 ${
                items.length <= 2 ? 'lg:h-64' : ''
              }`}
            >
              {card.image ? (
                <img
                  src={card.image}
                  alt=""
                  loading="lazy"
                  className="h-full w-auto object-contain drop-shadow-[0_20px_40px_rgba(0,0,0,0.6)] transition-transform duration-500 group-hover:-translate-y-3 group-hover:scale-105"
                  onError={(e) => {
                    e.currentTarget.src = FALLBACK_DEVICE_IMAGE;
                  }}
                />
              ) : (
                <div className="h-full w-24 rounded-t-3xl bg-white/[0.04] sm:w-32" />
              )}
            </div>
          </Link>
        ))}
      </div>

      <Link to="/sell-your-phone" className="link-underline mt-6 inline-block text-sm sm:hidden">
        View all phones
      </Link>
    </section>
  );
}
