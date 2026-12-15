import { useEffect, useState } from 'react';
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
          <h2 id="sell-by-brand" className="section-title">
            Sell by Brand
          </h2>
          <p className="mt-2 text-ink-600">Pick your phone’s maker to see every model we compare.</p>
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
            className={`group relative flex h-52 flex-col overflow-hidden rounded-2xl border border-ink-200 bg-white p-4 transition-colors hover:border-ink-1000 sm:h-72 sm:p-6 ${
              items.length <= 2 ? 'lg:h-80' : ''
            }`}
          >
            <h3 className="text-lg font-bold text-ink-1000 sm:text-2xl">{card.name}</h3>
            <span className="mt-1 text-xs font-semibold text-ink-1000 underline underline-offset-4 sm:text-sm">
              View all
            </span>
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
                  className="h-full w-auto object-contain transition-transform duration-300 group-hover:-translate-y-3"
                  onError={(e) => {
                    e.currentTarget.src = FALLBACK_DEVICE_IMAGE;
                  }}
                />
              ) : (
                <div className="h-full w-24 rounded-t-3xl bg-ink-100 sm:w-32" />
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
