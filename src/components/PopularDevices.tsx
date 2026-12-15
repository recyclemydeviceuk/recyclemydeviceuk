import { Loader2 } from 'lucide-react';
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
          <h2 id="popular-phones" className="section-title">
            Popular Phones
          </h2>
          <p className="mt-2 text-ink-600">The models people are selling right now.</p>
        </div>
        <div className="scrollbar-hide -mx-4 overflow-x-auto px-4 sm:mx-0 sm:px-0">
          <div className="flex min-w-max gap-2">
            {brands.map((brand) => (
              <button
                key={brand}
                type="button"
                onClick={() => setActiveBrand(brand)}
                className={`pill ${activeBrand === brand ? 'pill-on' : 'pill-off'}`}
                aria-pressed={activeBrand === brand}
              >
                {brand}
              </button>
            ))}
          </div>
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center rounded-2xl border border-ink-200 py-20">
          <Loader2 className="h-7 w-7 animate-spin text-ink-400" />
        </div>
      ) : devices.length === 0 ? (
        <div className="rounded-2xl bg-ink-100 py-16 text-center text-ink-600">No {activeBrand} devices yet.</div>
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-5">
          {devices.map((device, index) => (
            // Six is plenty on a phone; the button below leads to the rest.
            <div key={device._id} className={index >= 6 ? 'hidden sm:block' : ''}>
              <DeviceCard device={device} />
            </div>
          ))}
        </div>
      )}

      {activeBrand && (
        <div className="mt-8 flex justify-center">
          <Link to={`/sell-your-phone?brand=${encodeURIComponent(activeBrand)}`} className="btn-outline">
            View all {activeBrand} phones
          </Link>
        </div>
      )}
    </section>
  );
}
