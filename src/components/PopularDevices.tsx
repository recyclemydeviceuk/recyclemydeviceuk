import { ArrowRight, Loader2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { deviceAPI } from '../services/api';
import { ApiResult } from '../services/apiTypes';
import DeviceCard, { DeviceCardData } from './DeviceCard';

interface PopularDevicesProps {
  brands: string[];
}

const DEVICES_SHOWN = 10;

/** Popular phones with brand pill tabs (one section instead of one per brand). */
export default function PopularDevices({ brands }: PopularDevicesProps) {
  const [activeBrand, setActiveBrand] = useState<string>('');
  const [devices, setDevices] = useState<DeviceCardData[]>([]);
  const [loading, setLoading] = useState(true);

  // Default to the first brand once the list arrives.
  useEffect(() => {
    if (brands.length > 0 && !brands.includes(activeBrand)) {
      setActiveBrand(brands[0]);
    }
  }, [brands, activeBrand]);

  useEffect(() => {
    if (!activeBrand) return;
    let cancelled = false;

    const fetchDevices = async () => {
      try {
        setLoading(true);
        const response = (await deviceAPI.getAllDevices({ brand: activeBrand, limit: DEVICES_SHOWN })) as unknown as ApiResult<
          DeviceCardData[]
        >;
        if (!cancelled && response.success && response.data) {
          setDevices(response.data.slice(0, DEVICES_SHOWN));
        }
      } catch (error) {
        console.error(`Error fetching ${activeBrand} devices:`, error);
        if (!cancelled) setDevices([]);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    fetchDevices();
    return () => {
      cancelled = true;
    };
  }, [activeBrand]);

  if (brands.length === 0) return null;

  return (
    <section className="site-container pb-14 sm:pb-20" aria-labelledby="popular-phones">
      <div className="mb-6 flex flex-col gap-4 sm:mb-8 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <span className="eyebrow">Trending</span>
          <h2 id="popular-phones" className="section-title mt-4">
            Popular <span className="text-gradient">phones</span>
          </h2>
          <p className="mt-3 text-night-400">The models people are selling right now.</p>
        </div>
        <div className="scrollbar-hide -mx-4 overflow-x-auto px-4 sm:mx-0 sm:px-0">
          <div className="flex min-w-max gap-1 rounded-full border border-white/[0.08] bg-white/[0.03] p-1">
            {brands.map((brand) => (
              <button
                key={brand}
                type="button"
                onClick={() => setActiveBrand(brand)}
                className={`rounded-full px-5 py-2 text-sm font-semibold transition-all ${
                  activeBrand === brand ? 'bg-brand text-night-950 shadow-[0_0_24px_rgba(197,237,136,0.35)]' : 'text-night-300 hover:text-white'
                }`}
                aria-pressed={activeBrand === brand}
              >
                {brand}
              </button>
            ))}
          </div>
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center rounded-4xl border border-white/[0.07] py-24">
          <Loader2 className="h-7 w-7 animate-spin text-night-500" />
        </div>
      ) : devices.length === 0 ? (
        <div className="rounded-4xl border border-white/[0.07] bg-white/[0.03] py-16 text-center text-night-300">No {activeBrand} devices yet.</div>
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-5">
          {devices.map((device) => (
            <DeviceCard key={device._id} device={device} />
          ))}
        </div>
      )}

      {activeBrand && (
        <div className="mt-8 flex justify-center">
          <Link to={`/sell-your-phone?brand=${encodeURIComponent(activeBrand)}`} className="btn-outline">
            View all {activeBrand} phones
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      )}
    </section>
  );
}
