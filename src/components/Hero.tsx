import { Loader2, Search } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { deviceAPI } from '../services/api';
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
}

/** Headline, one line of copy and the device search. Nothing else. */
export default function Hero() {
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<Device[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [showResults, setShowResults] = useState(false);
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

  return (
    <section className="site-container py-20 sm:py-28 lg:py-32">
      <div className="mx-auto max-w-2xl text-center">
        <h1 className="text-4xl font-semibold leading-[1.1] text-white sm:text-5xl lg:text-[56px]">
          Get the best price for your old phone
        </h1>
        <p className="mx-auto mt-5 max-w-lg text-base leading-relaxed text-night-300 sm:text-lg">
          Compare offers from UK recyclers, post your phone for free and get paid fast.
        </p>

        <div className="relative mx-auto mt-9 max-w-xl text-left" ref={searchRef}>
          <form
            onSubmit={handleSubmit}
            className="flex h-14 items-center rounded-xl border border-night-700 bg-night-900 pl-4 pr-1.5 focus-within:border-brand"
          >
            <Search className="mr-3 h-5 w-5 flex-shrink-0 text-night-400" />
            <input
              type="text"
              placeholder="Search your phone"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onFocus={() => searchQuery.trim().length >= 2 && setShowResults(true)}
              className="min-w-0 flex-1 bg-transparent text-base text-white placeholder:text-night-500 focus:outline-none"
              aria-label="Search for your device"
            />
            <button type="submit" className="btn-accent ml-2 h-11 flex-shrink-0 px-5">
              {isSearching && <Loader2 className="h-4 w-4 animate-spin" />}
              Get price
            </button>
          </form>

          {showResults && searchResults.length > 0 && (
            <div className="absolute left-0 right-0 top-full z-40 mt-2 overflow-hidden rounded-xl border border-night-700 bg-night-900 p-1.5">
              {searchResults.map((device) => (
                <button
                  key={device._id}
                  type="button"
                  onClick={() => handleDeviceClick(device._id)}
                  className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left hover:bg-night-800"
                >
                  <span className="flex h-10 w-10 flex-shrink-0 items-center justify-center">
                    <DeviceImage src={device.image} alt="" className="h-10 w-10 object-contain" />
                  </span>
                  <span className="min-w-0 flex-1 truncate text-sm font-medium text-white">{device.name}</span>
                  <span className="text-sm text-night-400">{device.brand?.name}</span>
                </button>
              ))}
            </div>
          )}

          {showResults && searchResults.length === 0 && !isSearching && searchQuery.trim().length >= 2 && (
            <div className="absolute left-0 right-0 top-full z-40 mt-2 rounded-xl border border-night-700 bg-night-900 p-5 text-center">
              <p className="text-sm font-medium text-white">No devices found for “{searchQuery}”</p>
              <p className="mt-1 text-sm text-night-400">Try a different model name or browse all phones.</p>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
