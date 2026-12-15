import { Loader2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { deviceAPI } from '../services/api';
import { ApiResult } from '../services/apiTypes';
import DeviceCard, { DeviceCardData } from './DeviceCard';

interface PopularDevicesProps {
  brands: string[];
}

const DEVICES_SHOWN = 4;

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
    <section className="site-container py-8 sm:py-12" aria-labelledby="popular-phones">
      <div className="mb-8 flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
        <h2 id="popular-phones" className="section-title">
          Popular phones
        </h2>
        {brands.length > 1 && (
          <div className="scrollbar-hide -mx-4 overflow-x-auto px-4 sm:mx-0 sm:px-0">
            <div className="flex min-w-max gap-6">
              {brands.map((brand) => (
                <button
                  key={brand}
                  type="button"
                  onClick={() => setActiveBrand(brand)}
                  className={`border-b-2 pb-1 font-medium transition-colors ${
                    activeBrand === brand ? 'border-brand text-white' : 'border-transparent text-night-400 hover:text-white'
                  }`}
                  aria-pressed={activeBrand === brand}
                >
                  {brand}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-24">
          <Loader2 className="h-7 w-7 animate-spin text-night-500" />
        </div>
      ) : devices.length === 0 ? (
        <p className="py-16 text-center text-night-300">No {activeBrand} phones yet.</p>
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
          {devices.map((device) => (
            <DeviceCard key={device._id} device={device} />
          ))}
        </div>
      )}

      <div className="mt-8 text-center">
        <Link to="/sell-your-phone" className="link-underline">
          View all phones
        </Link>
      </div>
    </section>
  );
}
