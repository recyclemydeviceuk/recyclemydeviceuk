import { ArrowRight, Loader2, Search } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { deviceAPI, pricingAPI } from '../services/api';
import { ApiResult } from '../services/apiTypes';
import { DeviceImage } from './DeviceCard';

interface Device {
  _id: string;
  name: string;
  brand: {
    _id: string;
    name: string;
  };
  image: string;
  storageOptions?: string[];
}

interface PricingOffer {
  price: number;
}

// Newer flagships make the best hero; fall back to a random device.
const HERO_PREFERENCE = [/iphone 17 pro max/i, /iphone 17 pro/i, /iphone 16 pro max/i, /iphone 16 pro/i, /galaxy s25 ultra/i];

function pickFeaturedDevice(devices: Device[]): Device {
  for (const pattern of HERO_PREFERENCE) {
    const match = devices.find((d) => pattern.test(d.name));
    if (match) return match;
  }
  return devices[Math.floor(Math.random() * devices.length)];
}

export default function Hero() {
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<Device[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [showResults, setShowResults] = useState(false);
  const [featuredDevice, setFeaturedDevice] = useState<Device | null>(null);
  const [bestPrice, setBestPrice] = useState<number | null>(null);
  const [searchPlaceholder, setSearchPlaceholder] = useState('Search e.g. iPhone 15, Galaxy S24');
  const searchRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

  // Real-time search
  useEffect(() => {
    const searchDevices = async () => {
      if (searchQuery.trim().length < 2) {
        setSearchResults([]);
        setShowResults(false);
        return;
      }

      setIsSearching(true);
      try {
        const response = (await deviceAPI.getAllDevices({ search: searchQuery })) as unknown as ApiResult<Device[]>;
        if (response.success && response.data) {
          setSearchResults(response.data.slice(0, 6));
          setShowResults(true);
        }
      } catch (error) {
        console.error('Search error:', error);
        setSearchResults([]);
      } finally {
        setIsSearching(false);
      }
    };

    const debounceTimer = setTimeout(searchDevices, 300);
    return () => clearTimeout(debounceTimer);
  }, [searchQuery]);

  // Click outside closes the results
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setShowResults(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const term = searchQuery.trim();
    if (!term) {
      navigate('/sell-your-phone');
      return;
    }
    if (searchResults.length === 1) {
      handleDeviceClick(searchResults[0]._id);
      return;
    }
    navigate(`/sell-your-phone?search=${encodeURIComponent(term)}`);
  };

  const handleDeviceClick = (deviceId: string) => {
    navigate(`/phone/${deviceId}`);
    setShowResults(false);
    setSearchQuery('');
  };

  // Featured device, live offers and a placeholder built from real catalogue names
  useEffect(() => {
    const fetchFeaturedDevice = async () => {
      try {
        const devicesResponse = (await deviceAPI.getAllDevices({ limit: 100 })) as unknown as ApiResult<Device[]>;
        const devices: Device[] = devicesResponse?.success ? devicesResponse.data || [] : [];
        if (devices.length === 0) return;

        // Short placeholder from a real catalogue name so it never gets cut off.
        const sample = devices.find((d) => d.name.length <= 18);
        if (sample) {
          setSearchPlaceholder(`Search e.g. ${sample.name}`);
        }

        const device = pickFeaturedDevice(devices);
        setFeaturedDevice(device);

        const storage = device.storageOptions?.[0] || '256GB';
        const pricingResponse = (await pricingAPI.getDevicePrices(device._id, storage, 'Good')) as unknown as ApiResult<{
          offers?: PricingOffer[];
        }>;
        const prices = (pricingResponse.data?.offers || []).map((offer) => offer.price).filter((price) => price > 0);
        if (prices.length > 0) {
          setBestPrice(Math.round(Math.max(...prices)));
        }
      } catch (error) {
        console.error('Error fetching featured device:', error);
      }
    };

    fetchFeaturedDevice();
  }, []);


  return (
    // Pulls up underneath the floating header so the glow runs to the top of the page.
    <section className="relative -mt-[72px] overflow-hidden pt-[72px]">
      <div className="site-container relative grid items-center gap-12 pb-16 pt-14 sm:pb-24 sm:pt-20 lg:grid-cols-[1.1fr,1fr] lg:gap-10 lg:pb-32 lg:pt-24">
        {/* Headline + search */}
        <div>
          <h1 className="font-display text-[42px] font-bold leading-[1.04] tracking-tight text-white sm:text-6xl xl:text-7xl">
            Get the <span className="text-brand">best price</span> for your old phone
          </h1>
          <p className="mt-5 max-w-lg text-lg leading-relaxed text-night-300">
            Compare UK recyclers, post it for free and get paid fast.
          </p>

          <div className="relative mt-9 max-w-lg" ref={searchRef}>
            <form
              onSubmit={handleSubmit}
              className="flex h-16 items-center rounded-full border border-white/10 bg-night-900 pl-6 pr-2 transition-colors focus-within:border-brand/60"
            >
              <input
                type="text"
                placeholder={searchPlaceholder}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onFocus={() => searchQuery.trim().length >= 2 && setShowResults(true)}
                className="min-w-0 flex-1 bg-transparent text-base text-white placeholder:text-night-400 focus:outline-none"
                aria-label="Search for your phone"
              />
              <button
                type="submit"
                className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-full bg-brand text-night-950 transition-colors hover:bg-brand-200 focus:outline-none focus-visible:ring-4 focus-visible:ring-brand/30"
                aria-label="Search"
              >
                {isSearching ? <Loader2 className="h-5 w-5 animate-spin" /> : <Search className="h-5 w-5" />}
              </button>
            </form>

            {showResults && searchResults.length > 0 && (
              <div className="absolute left-0 right-0 top-full z-40 mt-2 overflow-hidden rounded-3xl border border-white/10 bg-night-900 p-2 shadow-lift">
                {searchResults.map((device) => (
                  <button
                    key={device._id}
                    type="button"
                    onClick={() => handleDeviceClick(device._id)}
                    className="flex w-full items-center gap-4 rounded-2xl px-3 py-2.5 text-left transition-colors hover:bg-white/[0.05]"
                  >
                    <DeviceImage src={device.image} alt="" className="h-10 w-10 flex-shrink-0 object-contain" />
                    <span className="truncate font-medium text-white">{device.name}</span>
                  </button>
                ))}
              </div>
            )}

            {showResults && searchResults.length === 0 && !isSearching && searchQuery.trim().length >= 2 && (
              <div className="absolute left-0 right-0 top-full z-40 mt-2 rounded-3xl border border-white/10 bg-night-900 p-5 text-center text-night-200 shadow-lift">
                No phones found for “{searchQuery}”
              </div>
            )}
          </div>
        </div>

        {/* Featured phone with its live best price */}
        <div className="relative flex flex-col items-center">
          <div
            aria-hidden="true"
            className="glow-lime pointer-events-none absolute left-1/2 top-[45%] h-[420px] w-[420px] -translate-x-1/2 -translate-y-1/2 sm:h-[680px] sm:w-[680px]"
          />
          <div className="relative flex h-64 w-full items-center justify-center sm:h-96 lg:h-[440px]">
            {featuredDevice && (
              <DeviceImage
                src={featuredDevice.image}
                alt={featuredDevice.name}
                className="h-full w-auto max-w-full object-contain"
              />
            )}
          </div>
          {featuredDevice && bestPrice !== null && (
            <Link
              to={`/phone/${featuredDevice._id}`}
              className="group relative mt-8 inline-flex items-center gap-2 text-night-200 transition-colors hover:text-white"
            >
              {featuredDevice.name}
              <span className="font-semibold text-brand">up to £{bestPrice}</span>
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </Link>
          )}
        </div>
      </div>
    </section>
  );
}
