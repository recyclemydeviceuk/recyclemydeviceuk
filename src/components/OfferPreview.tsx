import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { deviceAPI, pricingAPI } from '../services/api';
import { ApiResult } from '../services/apiTypes';
import { FALLBACK_DEVICE_IMAGE } from './DeviceCard';

interface Device {
  _id: string;
  name: string;
  image?: string;
  storageOptions?: string[];
}

interface Offer {
  recycler: { id: string; name: string; logo?: string };
  price: number;
}

// The hero shows an iPhone, so this card uses a Samsung: newest Ultra first.
const PREFERRED = [/s26 ultra/i, /s25 ultra/i, /s24 ultra/i];
const CONDITION = 'Good';

/** A real phone with its live recycler offers, side by side. */
export default function OfferPreview() {
  const [device, setDevice] = useState<Device | null>(null);
  const [offers, setOffers] = useState<Offer[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      try {
        const response = (await deviceAPI.getAllDevices({ brand: 'Samsung', limit: 100 })) as unknown as ApiResult<
          Device[]
        >;
        const devices = response?.success ? response.data || [] : [];
        const match =
          PREFERRED.map((pattern) => devices.find((d) => pattern.test(d.name))).find(Boolean) || devices[0];
        if (!match || cancelled) return;
        setDevice(match);

        const prices = (await pricingAPI.getDevicePrices(
          match._id,
          match.storageOptions?.[0],
          CONDITION,
        )) as unknown as ApiResult<{ offers?: Offer[] }>;
        if (cancelled) return;
        setOffers(
          (prices?.data?.offers || [])
            .filter((offer) => offer.price > 0)
            .sort((a, b) => b.price - a.price)
            .slice(0, 3),
        );
      } catch (error) {
        console.error('Error loading the offer preview:', error);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    load();
    return () => {
      cancelled = true;
    };
  }, []);

  if (!loading && !device) {
    return (
      <div className="card mx-auto w-full max-w-[480px] p-8 text-center">
        <p className="text-lg font-bold text-ink-1000">See what your phone is worth</p>
        <p className="mt-2 text-sm text-ink-600">Find your model to compare live offers.</p>
        <Link to="/sell-your-phone" className="btn-accent mt-6">
          Browse all phones
        </Link>
      </div>
    );
  }

  return (
    <div className="card mx-auto w-full max-w-[480px] overflow-hidden" aria-busy={loading}>
      <div className="flex h-60 items-center justify-center overflow-hidden bg-ink-100 sm:h-72">
        {device && (
          <img
            src={device.image || FALLBACK_DEVICE_IMAGE}
            alt={device.name}
            loading="lazy"
            className="h-full w-auto scale-125 object-contain"
            onError={(e) => {
              e.currentTarget.src = FALLBACK_DEVICE_IMAGE;
            }}
          />
        )}
      </div>

      <div className="p-5 sm:p-6">
        {device ? (
          <>
            <h3 className="text-lg font-bold text-ink-1000">{device.name}</h3>
            <p className="mt-0.5 text-sm text-ink-600">
              {[device.storageOptions?.[0], `${CONDITION} condition`].filter(Boolean).join(' · ')}
            </p>
          </>
        ) : (
          <div className="h-12 w-48 animate-pulse rounded-lg bg-ink-100" />
        )}

        {loading ? (
          <div className="mt-4 space-y-2">
            <div className="h-16 animate-pulse rounded-xl bg-ink-100" />
            <div className="h-16 animate-pulse rounded-xl bg-ink-100" />
          </div>
        ) : offers.length > 0 ? (
          <ul className="mt-4 space-y-2">
            {offers.map((offer, index) => {
              const isBest = index === 0 && offers.length > 1 && offer.price > offers[1].price;
              return (
                <li
                  key={offer.recycler.id}
                  className={`flex h-16 items-center gap-3 rounded-xl border px-4 ${
                    isBest ? 'border-brand' : 'border-ink-200'
                  }`}
                >
                  <span className="flex h-9 w-9 flex-shrink-0 items-center justify-center overflow-hidden rounded-full border border-ink-200 bg-white text-xs font-bold text-ink-1000">
                    {offer.recycler.logo ? (
                      <img src={offer.recycler.logo} alt="" className="h-full w-full object-contain" />
                    ) : (
                      offer.recycler.name.substring(0, 2).toUpperCase()
                    )}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-semibold text-ink-1000">{offer.recycler.name}</span>
                    {isBest && <span className="block text-xs font-semibold text-brand-700">Best price</span>}
                  </span>
                  <span className="text-xl font-bold tracking-tight text-ink-1000">£{Math.round(offer.price)}</span>
                </li>
              );
            })}
          </ul>
        ) : null}

        {device && (
          <Link to={`/phone/${device._id}`} className="btn-accent mt-4 w-full">
            Compare offers
          </Link>
        )}
      </div>
    </div>
  );
}
