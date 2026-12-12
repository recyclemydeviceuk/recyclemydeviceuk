import { Check, Loader2, Search } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { deviceAPI, pricingAPI } from '../services/api';
import { ApiResult } from '../services/apiTypes';
import { FALLBACK_DEVICE_IMAGE } from './DeviceCard';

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
  recycler: {
    id: string;
    name: string;
    logo: string;
    city: string;
  };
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

const TRUST_POINTS = ['Free postage', 'Fast payment', 'Verified UK recyclers'];

export default function Hero() {
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<Device[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [showResults, setShowResults] = useState(false);
  const [featuredDevice, setFeaturedDevice] = useState<Device | null>(null);
  const [featuredPrices, setFeaturedPrices] = useState<PricingOffer[]>([]);
  const [isLoadingPrices, setIsLoadingPrices] = useState(true);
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
        const offers: PricingOffer[] = (pricingResponse.data?.offers || []).filter(
          (offer: PricingOffer) => offer.price > 0,
        );
        if (offers.length > 0) {
          setFeaturedPrices([...offers].sort((a, b) => b.price - a.price).slice(0, 2));
        }
      } catch (error) {
        console.error('Error fetching featured device:', error);
      } finally {
        setIsLoadingPrices(false);
      }
    };

    fetchFeaturedDevice();
  }, []);

  const bestOffer = featuredPrices[0];
  const nextOffer = featuredPrices[1];

  return (
    // Pulls up underneath the floating header so the cream runs to the top of the page.
    <section className="relative -mt-[76px] overflow-hidden bg-accent-300 pt-[76px] sm:-mt-20 sm:pt-20">
      <div className="site-container grid items-center gap-6 pb-12 pt-6 sm:pb-16 lg:grid-cols-[1.05fr,1fr] lg:gap-10 lg:pb-20 lg:pt-10">
        {/* Copy + search */}
        <div className="order-2 lg:order-1">
          <h1 className="text-[34px] font-bold leading-[1.1] tracking-tight sm:text-5xl lg:text-[58px]">
            <span className="text-ink-700">Get the </span>
            <span className="text-ink-1000">Best Price </span>
            <span className="text-ink-700">for Your </span>
            <span className="text-ink-1000">Old Phone</span>
          </h1>
          <p className="mt-4 max-w-lg text-base leading-relaxed text-ink-600 sm:mt-5 sm:text-lg">
            Compare offers from trusted UK recyclers and get paid fast. Free postage, quick payment and eco-friendly
            recycling.
          </p>

          <div className="relative mt-7 max-w-xl sm:mt-8" ref={searchRef}>
            <form
              onSubmit={handleSubmit}
              className="flex h-14 items-center rounded-full border-2 border-accent-700 bg-white pl-5 pr-1.5 shadow-soft focus-within:border-accent-800 sm:h-16 sm:pl-6"
            >
              <input
                type="text"
                placeholder={searchPlaceholder}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onFocus={() => searchQuery.trim().length >= 2 && setShowResults(true)}
                className="min-w-0 flex-1 bg-transparent text-sm text-ink-1000 placeholder:text-ink-400 focus:outline-none sm:text-base"
                aria-label="Search for your device"
              />
              <button
                type="submit"
                className="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-full bg-ink-1000 text-white transition-colors hover:bg-ink-800 sm:h-12 sm:w-auto sm:gap-2 sm:px-6"
                aria-label="Search"
              >
                {isSearching ? <Loader2 className="h-5 w-5 animate-spin" /> : <Search className="h-5 w-5" />}
                <span className="hidden text-sm font-semibold sm:inline">Search</span>
              </button>
            </form>

            {showResults && searchResults.length > 0 && (
              <div className="absolute left-0 right-0 top-full z-40 mt-2 overflow-hidden rounded-2xl border border-ink-200 bg-white p-2 shadow-lift">
                <p className="px-3 py-2 text-xs font-semibold uppercase tracking-wide text-ink-500">Devices</p>
                {searchResults.map((device) => (
                  <button
                    key={device._id}
                    type="button"
                    onClick={() => handleDeviceClick(device._id)}
                    className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-colors hover:bg-ink-100"
                  >
                    <span className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-xl bg-ink-100">
                      <img
                        src={device.image || FALLBACK_DEVICE_IMAGE}
                        alt=""
                        className="h-10 w-10 object-contain mix-blend-multiply"
                        onError={(e) => {
                          e.currentTarget.src = FALLBACK_DEVICE_IMAGE;
                        }}
                      />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-semibold text-ink-1000">{device.name}</span>
                      <span className="block text-sm text-ink-500">{device.brand?.name}</span>
                    </span>
                    <span className="text-sm font-semibold text-ink-1000">Compare →</span>
                  </button>
                ))}
              </div>
            )}

            {showResults && searchResults.length === 0 && !isSearching && searchQuery.trim().length >= 2 && (
              <div className="absolute left-0 right-0 top-full z-40 mt-2 rounded-2xl border border-ink-200 bg-white p-5 text-center shadow-lift">
                <p className="font-semibold text-ink-1000">No devices found for “{searchQuery}”</p>
                <p className="mt-1 text-sm text-ink-500">Try a different model name or browse all phones.</p>
              </div>
            )}
          </div>

          <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-ink-700">
            {TRUST_POINTS.map((point) => (
              <span key={point} className="inline-flex items-center gap-1.5">
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-ink-1000 text-white">
                  <Check className="h-3 w-3" strokeWidth={3} />
                </span>
                {point}
              </span>
            ))}
            <Link to="/sell-your-phone" className="link-underline">
              Browse all phones
            </Link>
          </div>
        </div>

        {/* Product visual + live offer */}
        <div className="relative order-1 flex justify-center lg:order-2">
          <div
            aria-hidden="true"
            className="absolute left-1/2 top-1/2 h-[260px] w-[260px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-accent-600/50 blur-3xl sm:h-[380px] sm:w-[380px] lg:h-[460px] lg:w-[460px]"
          />
          <div className="relative flex h-56 w-full items-center justify-center sm:h-80 sm:justify-end lg:h-[500px] lg:items-start lg:pl-24 lg:pt-4">
            {featuredDevice ? (
              <img
                src={featuredDevice.image || FALLBACK_DEVICE_IMAGE}
                alt={featuredDevice.name}
                className="h-full w-auto max-w-full object-contain mix-blend-multiply drop-shadow-xl sm:h-[85%] lg:h-[88%]"
                onError={(e) => {
                  e.currentTarget.src = FALLBACK_DEVICE_IMAGE;
                }}
              />
            ) : (
              <div className="h-full w-40 animate-pulse rounded-[2.5rem] bg-accent-400/60 sm:w-56" />
            )}
          </div>

          {/* Live best-offer card */}
          <div className="absolute bottom-0 left-0 hidden w-[290px] rounded-3xl border border-ink-200 bg-white p-5 shadow-lift sm:block lg:bottom-2 lg:left-0">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-success-200 px-2.5 py-1 text-xs font-semibold text-success-700">
                <span className="h-1.5 w-1.5 rounded-full bg-success-700" />
                Best offer today
              </span>
              <span className="text-xs text-ink-500">Good condition</span>
            </div>
            <p className="mt-3 truncate text-sm font-semibold text-ink-1000">
              {featuredDevice
                ? `${featuredDevice.name} ${featuredDevice.storageOptions?.[0] || ''}`.trim()
                : 'Finding a great deal…'}
            </p>

            {bestOffer ? (
              <>
                <div className="mt-3 flex items-center justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-2.5">
                    <span className="flex h-9 w-9 flex-shrink-0 items-center justify-center overflow-hidden rounded-full border border-ink-200 bg-white">
                      {bestOffer.recycler.logo ? (
                        <img src={bestOffer.recycler.logo} alt="" className="h-full w-full object-contain" />
                      ) : (
                        <span className="text-xs font-bold text-ink-1000">
                          {bestOffer.recycler.name.substring(0, 2).toUpperCase()}
                        </span>
                      )}
                    </span>
                    <span className="truncate text-sm text-ink-700">{bestOffer.recycler.name}</span>
                  </div>
                  <span className="text-3xl font-bold tracking-tight text-ink-1000">
                    £{Math.round(bestOffer.price)}
                  </span>
                </div>
                {nextOffer && nextOffer.price < bestOffer.price && (
                  <p className="mt-2 text-xs text-ink-500">
                    £{Math.round(bestOffer.price - nextOffer.price)} more than the next best offer
                  </p>
                )}
              </>
            ) : isLoadingPrices ? (
              <div className="mt-3 flex items-center gap-2 text-sm text-ink-500">
                <Loader2 className="h-4 w-4 animate-spin" /> Loading live prices…
              </div>
            ) : (
              <p className="mt-3 text-sm text-ink-500">Search your device to see live offers.</p>
            )}

            <button
              type="button"
              onClick={() => featuredDevice && navigate(`/phone/${featuredDevice._id}`)}
              disabled={!featuredDevice}
              className="btn-accent mt-4 w-full"
            >
              Compare all offers
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
