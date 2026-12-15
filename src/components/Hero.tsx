import { ArrowRight, BadgeCheck, Loader2, Search, Truck, Zap } from 'lucide-react';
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

const TRUST_POINTS = [
  { icon: Truck, label: 'Free postage' },
  { icon: Zap, label: 'Fast payment' },
  { icon: BadgeCheck, label: 'Verified UK recyclers' },
];

export default function Hero() {
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<Device[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [showResults, setShowResults] = useState(false);
  const [featuredDevice, setFeaturedDevice] = useState<Device | null>(null);
  const [featuredPrices, setFeaturedPrices] = useState<PricingOffer[]>([]);
  const [isLoadingPrices, setIsLoadingPrices] = useState(true);
  const [searchPlaceholder, setSearchPlaceholder] = useState('Search e.g. iPhone 15, Galaxy S24');
  const [catalogueSize, setCatalogueSize] = useState<number | null>(null);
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
        setCatalogueSize(devicesResponse.pagination?.total ?? devices.length);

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
    // Pulls up underneath the floating header so the backdrop runs to the top of the page.
    <section className="relative -mt-[76px] overflow-hidden pt-[76px] sm:-mt-20 sm:pt-20">
      {/* Backdrop: grid, lime spotlight and a soft fade into the page */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <div className="bg-grid absolute inset-0" />
        <div className="glow-lime absolute -right-40 -top-40 h-[720px] w-[720px] opacity-70 lg:right-[-80px]" />
        <div className="glow-lime absolute -bottom-72 -left-60 h-[560px] w-[560px] opacity-30" />
        <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-b from-transparent to-night-950" />
      </div>

      <div className="site-container relative grid items-center gap-10 pb-16 pt-8 sm:pb-20 lg:grid-cols-[1.15fr,1fr] lg:gap-6 lg:pb-28 lg:pt-16">
        {/* Copy + search */}
        <div className="animate-fade-up">
          <span className="eyebrow">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-pulse-ring rounded-full bg-brand" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-brand" />
            </span>
            Live prices from UK recyclers
          </span>

          <h1 className="mt-6 font-display text-[40px] font-bold leading-[1.02] tracking-tight text-white sm:text-6xl lg:text-[64px] xl:text-[72px]">
            Get the <span className="text-gradient">best price</span>
            <br className="hidden sm:block" /> for your old phone
          </h1>
          <p className="mt-5 max-w-lg text-base leading-relaxed text-night-300 sm:text-lg">
            Compare offers from trusted UK recyclers in seconds, post it for free and get paid fast. Better for your
            wallet and the planet.
          </p>

          <div className="relative mt-8 max-w-xl" ref={searchRef}>
            <form
              onSubmit={handleSubmit}
              className="group flex h-16 items-center rounded-full border border-white/10 bg-night-900/80 pl-5 pr-2 shadow-[0_20px_60px_-15px_rgba(0,0,0,0.8)] backdrop-blur-xl transition-colors focus-within:border-brand/60 sm:pl-6"
            >
              <Search className="mr-3 h-5 w-5 flex-shrink-0 text-night-400 transition-colors group-focus-within:text-brand" />
              <input
                type="text"
                placeholder={searchPlaceholder}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onFocus={() => searchQuery.trim().length >= 2 && setShowResults(true)}
                className="min-w-0 flex-1 bg-transparent text-sm text-white placeholder:text-night-500 focus:outline-none sm:text-base"
                aria-label="Search for your device"
              />
              <button
                type="submit"
                className="flex h-12 flex-shrink-0 items-center justify-center gap-2 rounded-full bg-brand px-4 font-semibold text-night-950 transition-all hover:bg-brand-200 hover:shadow-[0_0_30px_rgba(197,237,136,0.45)] sm:px-6"
                aria-label="Get my price"
              >
                {isSearching ? <Loader2 className="h-5 w-5 animate-spin" /> : <ArrowRight className="h-5 w-5 sm:hidden" />}
                <span className="hidden text-sm sm:inline">Get my price</span>
              </button>
            </form>

            {showResults && searchResults.length > 0 && (
              <div className="absolute left-0 right-0 top-full z-40 mt-2 overflow-hidden rounded-3xl border border-white/10 bg-night-900/95 p-2 shadow-lift backdrop-blur-xl">
                <p className="px-3 py-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-night-500">Devices</p>
                {searchResults.map((device) => (
                  <button
                    key={device._id}
                    type="button"
                    onClick={() => handleDeviceClick(device._id)}
                    className="group/item flex w-full items-center gap-3 rounded-2xl px-3 py-2.5 text-left transition-colors hover:bg-white/[0.05]"
                  >
                    <span className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-xl bg-white/[0.04]">
                      <DeviceImage src={device.image} alt="" className="h-10 w-10 object-contain" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-semibold text-white">{device.name}</span>
                      <span className="block text-sm text-night-400">{device.brand?.name}</span>
                    </span>
                    <span className="flex items-center gap-1 text-sm font-semibold text-night-300 transition-colors group-hover/item:text-brand">
                      Compare <ArrowRight className="h-4 w-4" />
                    </span>
                  </button>
                ))}
              </div>
            )}

            {showResults && searchResults.length === 0 && !isSearching && searchQuery.trim().length >= 2 && (
              <div className="absolute left-0 right-0 top-full z-40 mt-2 rounded-3xl border border-white/10 bg-night-900/95 p-5 text-center shadow-lift backdrop-blur-xl">
                <p className="font-semibold text-white">No devices found for “{searchQuery}”</p>
                <p className="mt-1 text-sm text-night-400">Try a different model name or browse all phones.</p>
              </div>
            )}
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-2">
            {TRUST_POINTS.map(({ icon: Icon, label }) => (
              <span
                key={label}
                className="inline-flex items-center gap-1.5 rounded-full border border-white/[0.08] bg-white/[0.03] px-3 py-1.5 text-xs font-medium text-night-200 sm:text-sm"
              >
                <Icon className="h-3.5 w-3.5 text-brand" />
                {label}
              </span>
            ))}
          </div>

          <div className="mt-10 flex items-center gap-6 border-t border-white/[0.06] pt-6 sm:gap-10">
            <div>
              <p className="font-display text-3xl font-bold text-white sm:text-4xl">
                {catalogueSize ?? '—'}
                <span className="text-brand">+</span>
              </p>
              <p className="mt-1 text-xs text-night-400 sm:text-sm">Phone models priced</p>
            </div>
            <div className="h-10 w-px bg-white/10" />
            <div>
              <p className="font-display text-3xl font-bold text-white sm:text-4xl">£0</p>
              <p className="mt-1 text-xs text-night-400 sm:text-sm">Postage, always</p>
            </div>
            <div className="h-10 w-px bg-white/10" />
            <Link to="/sell-your-phone" className="group inline-flex items-center gap-2 text-sm font-semibold text-white">
              Browse all phones
              <span className="flex h-8 w-8 items-center justify-center rounded-full border border-white/15 transition-all group-hover:border-brand group-hover:bg-brand group-hover:text-night-950">
                <ArrowRight className="h-4 w-4" />
              </span>
            </Link>
          </div>
        </div>

        {/* Product visual + live offer */}
        <div className="relative">
          <div className="relative mx-auto flex h-64 max-w-[560px] items-center justify-center sm:h-[400px] lg:h-[560px]">
            {/* Orbit rings */}
            <div aria-hidden="true" className="absolute left-1/2 top-1/2 h-[240px] w-[240px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/[0.06] sm:h-[380px] sm:w-[380px] lg:h-[480px] lg:w-[480px]" />
            <div aria-hidden="true" className="absolute left-1/2 top-1/2 h-[170px] w-[170px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-brand/15 sm:h-[270px] sm:w-[270px] lg:h-[340px] lg:w-[340px]" />
            <div aria-hidden="true" className="glow-lime absolute left-1/2 top-1/2 h-[300px] w-[300px] -translate-x-1/2 -translate-y-1/2 sm:h-[440px] sm:w-[440px]" />

            {featuredDevice ? (
              <DeviceImage
                src={featuredDevice.image}
                alt={featuredDevice.name}
                className="relative h-[88%] w-auto max-w-full animate-float object-contain"
              />
            ) : (
              <div className="relative h-[80%] w-36 animate-pulse rounded-[2.5rem] bg-white/[0.06] sm:w-52" />
            )}

            {/* Floating chip */}
            <div className="absolute right-0 top-6 hidden items-center gap-2 rounded-2xl border border-white/10 bg-night-900/80 px-3.5 py-2.5 text-sm shadow-lift backdrop-blur-xl sm:flex lg:right-2 lg:top-16">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-brand/15 text-brand">
                <Truck className="h-4 w-4" />
              </span>
              <span>
                <span className="block font-semibold text-white">Free postage</span>
                <span className="block text-xs text-night-400">Label or pack</span>
              </span>
            </div>
          </div>

          {/* Live best-offer card */}
          <div className="border-gradient absolute bottom-0 left-0 hidden w-[300px] rounded-3xl bg-night-900/85 p-5 shadow-lift backdrop-blur-xl sm:block lg:bottom-8 lg:left-[-12px]">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-brand/15 px-2.5 py-1 text-xs font-semibold text-brand">
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-brand" />
                Best offer today
              </span>
              <span className="text-xs text-night-500">Good condition</span>
            </div>
            <p className="mt-3 truncate text-sm font-semibold text-night-100">
              {featuredDevice
                ? `${featuredDevice.name} ${featuredDevice.storageOptions?.[0] || ''}`.trim()
                : 'Finding a great deal…'}
            </p>

            {bestOffer ? (
              <>
                <div className="mt-3 flex items-center justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-2.5">
                    <span className="flex h-9 w-9 flex-shrink-0 items-center justify-center overflow-hidden rounded-full border border-white/10 bg-white">
                      {bestOffer.recycler.logo ? (
                        <img src={bestOffer.recycler.logo} alt="" className="h-full w-full object-contain" />
                      ) : (
                        <span className="text-xs font-bold text-night-950">
                          {bestOffer.recycler.name.substring(0, 2).toUpperCase()}
                        </span>
                      )}
                    </span>
                    <span className="truncate text-sm text-night-300">{bestOffer.recycler.name}</span>
                  </div>
                  <span className="font-display text-4xl font-bold tracking-tight text-brand">
                    £{Math.round(bestOffer.price)}
                  </span>
                </div>
                {nextOffer && nextOffer.price < bestOffer.price && (
                  <p className="mt-2 text-xs text-night-400">
                    £{Math.round(bestOffer.price - nextOffer.price)} more than the next best offer
                  </p>
                )}
              </>
            ) : isLoadingPrices ? (
              <div className="mt-3 flex items-center gap-2 text-sm text-night-400">
                <Loader2 className="h-4 w-4 animate-spin" /> Loading live prices…
              </div>
            ) : (
              <p className="mt-3 text-sm text-night-400">Search your device to see live offers.</p>
            )}

            <button
              type="button"
              onClick={() => featuredDevice && navigate(`/phone/${featuredDevice._id}`)}
              disabled={!featuredDevice}
              className="btn-accent mt-4 w-full"
            >
              Compare all offers
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
