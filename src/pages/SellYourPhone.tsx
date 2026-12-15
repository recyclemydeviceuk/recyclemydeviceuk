import { useState, useRef, useEffect } from 'react';
import { Search, ChevronDown, Check, Loader2 } from 'lucide-react';
import { Link, useSearchParams } from 'react-router-dom';
import Header from '../components/Header';
import Footer from '../components/Footer';
import DeviceCard from '../components/DeviceCard';
import { deviceAPI, brandAPI } from '../services/api';
import { ApiResult } from '../services/apiTypes';

interface Phone {
  _id: string;
  name: string;
  brand: {
    _id: string;
    name: string;
  };
  image: string;
  category: string;
  storageOptions: string[];
}

export default function SellYourPhone() {
  const [searchParams] = useSearchParams();
  const [selectedBrand, setSelectedBrand] = useState('All');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [sortBy, setSortBy] = useState('name');
  const [searchQuery, setSearchQuery] = useState('');
  const [isSortOpen, setIsSortOpen] = useState(false);
  const [phones, setPhones] = useState<Phone[]>([]);
  const [brands, setBrands] = useState<string[]>(['All']);
  const [categories, setCategories] = useState<string[]>(['All']);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [totalDevices, setTotalDevices] = useState(0);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const observerTarget = useRef<HTMLDivElement>(null);
  
  const DEVICES_PER_PAGE = 18; // 3 rows × 6 devices

  // Set search query and brand from URL parameters on mount
  useEffect(() => {
    const urlSearch = searchParams.get('search');
    const urlBrand = searchParams.get('brand');
    
    if (urlSearch) {
      setSearchQuery(urlSearch);
    }
    
    if (urlBrand) {
      setSelectedBrand(urlBrand);
    }
  }, [searchParams]);

  // Fetch initial devices, brands, and categories on mount
  useEffect(() => {
    const fetchInitialData = async () => {
      try {
        setLoading(true);
        setError(null);

        // Fetch brands
        const brandsResponse: any = await brandAPI.getAllBrands();
        if (brandsResponse.success) {
          const brandNames = brandsResponse.data.map((b: any) => b.name);
          setBrands(['All', ...brandNames]);
        }

        // Fetch categories from utilities
        try {
          const categoriesResponse: any = await deviceAPI.getCategories();
          if (categoriesResponse.success && categoriesResponse.data) {
            // Backend returns array of strings directly
            setCategories(['All', ...categoriesResponse.data]);
          }
        } catch (err) {
          console.error('Error fetching categories:', err);
          // Set default categories as fallback
          setCategories(['All', 'Smartphone', 'Tablet', 'Laptop', 'Smartwatch', 'Console']);
        }

        // Fetch first page of devices
        const devicesResponse: any = await deviceAPI.getAllDevices({
          page: 1,
          limit: DEVICES_PER_PAGE,
          brand: selectedBrand !== 'All' ? selectedBrand : undefined,
          category: selectedCategory !== 'All' ? selectedCategory : undefined,
          search: searchQuery || undefined,
          sortBy,
        });

        if (devicesResponse.success) {
          setPhones(devicesResponse.data);
          setTotalDevices(devicesResponse.pagination?.total || 0);
          setHasMore(devicesResponse.data.length === DEVICES_PER_PAGE);
        }
      } catch (err: any) {
        console.error('Error fetching data:', err);
        setError(err.response?.data?.message || 'Failed to load devices');
      } finally {
        setLoading(false);
      }
    };

    fetchInitialData();
  }, []);

  // Reset and fetch devices when filters change
  useEffect(() => {
    const fetchFilteredDevices = async () => {
      if (loading) return; // Skip if initial load is still happening
      
      try {
        setLoading(true);
        setError(null);
        setPage(1);

        const devicesResponse = (await deviceAPI.getAllDevices({
          page: 1,
          limit: DEVICES_PER_PAGE,
          brand: selectedBrand !== 'All' ? selectedBrand : undefined,
          category: selectedCategory !== 'All' ? selectedCategory : undefined,
          search: searchQuery || undefined,
          sortBy,
        })) as unknown as ApiResult<Phone[]>;

        if (devicesResponse.success) {
          const list = devicesResponse.data || [];
          setPhones(list);
          setTotalDevices(devicesResponse.pagination?.total || 0);
          setHasMore(list.length === DEVICES_PER_PAGE);
        }
      } catch (err: any) {
        console.error('Error fetching devices:', err);
        setError(err.response?.data?.message || 'Failed to load devices');
      } finally {
        setLoading(false);
      }
    };

    // Debounce for search query
    const timeoutId = setTimeout(() => {
      fetchFilteredDevices();
    }, searchQuery ? 500 : 0);

    return () => clearTimeout(timeoutId);
  }, [selectedBrand, selectedCategory, searchQuery, sortBy]);

  // Load more devices
  const loadMoreDevices = async () => {
    if (loadingMore || !hasMore) return;

    try {
      setLoadingMore(true);
      const nextPage = page + 1;

      const devicesResponse: any = await deviceAPI.getAllDevices({
        page: nextPage,
        limit: DEVICES_PER_PAGE,
        brand: selectedBrand !== 'All' ? selectedBrand : undefined,
        category: selectedCategory !== 'All' ? selectedCategory : undefined,
        search: searchQuery || undefined,
        sortBy,
      });

      if (devicesResponse.success) {
        setPhones(prev => [...prev, ...devicesResponse.data]);
        setPage(nextPage);
        setHasMore(devicesResponse.data.length === DEVICES_PER_PAGE);
      }
    } catch (err: any) {
      console.error('Error loading more devices:', err);
    } finally {
      setLoadingMore(false);
    }
  };

  // Infinite scroll observer
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && hasMore && !loading && !loadingMore) {
          loadMoreDevices();
        }
      },
      { threshold: 0.1 }
    );

    const currentTarget = observerTarget.current;
    if (currentTarget) {
      observer.observe(currentTarget);
    }

    return () => {
      if (currentTarget) {
        observer.unobserve(currentTarget);
      }
    };
  }, [hasMore, loading, loadingMore, page, selectedBrand, searchQuery, sortBy]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsSortOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);


  // No client-side filtering - backend handles it
  const displayedPhones = phones;

  const sortLabel = sortBy === 'name-desc' ? 'Name (Z-A)' : 'Name (A-Z)';

  return (
    <div className="min-h-screen bg-white">
      <Header />

      <div className="site-container pt-6 sm:pt-10">
        {/* Breadcrumb */}
        <nav className="mb-4 flex items-center gap-2 text-sm text-ink-500" aria-label="Breadcrumb">
          <Link to="/" className="transition-colors hover:text-brand-700">Home</Link>
          <span>/</span>
          <span className="font-medium text-ink-1000">Sell Your Phone</span>
        </nav>

        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-ink-1000 sm:text-4xl lg:text-5xl">
              Sell Your Phone
            </h1>
            <p className="mt-3 max-w-xl text-ink-600">
              Choose your model to compare live offers from trusted UK recyclers.
            </p>
          </div>

          {/* Search + sort */}
          <div className="flex w-full flex-col gap-3 sm:flex-row lg:w-auto">
            <label className="flex h-12 flex-shrink-0 items-center gap-2 rounded-full border sm:flex-1 border-ink-200 bg-white px-5 transition-colors focus-within:border-brand lg:w-80 lg:flex-none">
              <Search className="h-4 w-4 flex-shrink-0 text-ink-400" />
              <input
                type="text"
                placeholder="Search phones..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-transparent text-sm text-ink-1000 placeholder:text-ink-400 focus:outline-none"
                aria-label="Search phones"
              />
            </label>

            <div className="relative" ref={dropdownRef}>
              <button
                type="button"
                onClick={() => setIsSortOpen(!isSortOpen)}
                className="flex h-12 w-full items-center justify-between gap-3 rounded-full border border-ink-200 bg-white px-5 text-sm font-medium text-ink-1000 transition-colors hover:border-brand sm:w-48"
                aria-haspopup="listbox"
                aria-expanded={isSortOpen}
              >
                <span>
                  <span className="text-ink-500">Sort: </span>
                  {sortLabel}
                </span>
                <ChevronDown className={`h-4 w-4 text-ink-500 transition-transform ${isSortOpen ? 'rotate-180' : ''}`} />
              </button>

              {isSortOpen && (
                <div className="absolute right-0 top-full z-20 mt-2 w-full min-w-[12rem] overflow-hidden rounded-2xl border border-ink-200 bg-white p-1.5 shadow-lift">
                  {[
                    { value: 'name', label: 'Name (A-Z)' },
                    { value: 'name-desc', label: 'Name (Z-A)' },
                  ].map((option) => (
                    <button
                      key={option.value}
                      type="button"
                      onClick={() => {
                        setSortBy(option.value);
                        setIsSortOpen(false);
                      }}
                      className="flex w-full items-center justify-between rounded-xl px-4 py-2.5 text-sm text-ink-1000 transition-colors hover:bg-ink-100"
                    >
                      <span>{option.label}</span>
                      {sortBy === option.value && <Check className="h-4 w-4" />}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Filters */}
        <div className="mt-8 space-y-4 border-y border-ink-200 py-5">
          <div className="flex items-center gap-4">
            <span className="hidden w-20 flex-shrink-0 text-sm font-semibold text-ink-1000 sm:block">Brand</span>
            <div className="scrollbar-hide -mx-4 overflow-x-auto px-4 sm:mx-0 sm:px-0">
              <div className="flex min-w-max gap-2 sm:min-w-0 sm:flex-wrap">
                {brands.map((brand) => (
                  <button
                    key={brand}
                    type="button"
                    onClick={() => setSelectedBrand(brand)}
                    className={`pill whitespace-nowrap ${selectedBrand === brand ? 'pill-on' : 'pill-off'}`}
                    aria-pressed={selectedBrand === brand}
                  >
                    {brand === 'All' ? 'All brands' : brand}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {categories.length > 1 && (
            <div className="flex items-center gap-4">
              <span className="hidden w-20 flex-shrink-0 text-sm font-semibold text-ink-1000 sm:block">Category</span>
              <div className="scrollbar-hide -mx-4 overflow-x-auto px-4 sm:mx-0 sm:px-0">
                <div className="flex min-w-max gap-2 sm:min-w-0 sm:flex-wrap">
                  {categories.map((category) => (
                    <button
                      key={category}
                      type="button"
                      onClick={() => setSelectedCategory(category)}
                      className={`pill whitespace-nowrap px-3.5 py-1.5 text-xs sm:text-sm ${
                        selectedCategory === category
                          ? 'border-brand bg-brand-100 text-brand-700'
                          : 'border-transparent bg-ink-100 text-ink-700 hover:bg-ink-200'
                      }`}
                      aria-pressed={selectedCategory === category}
                    >
                      {category === 'All' ? 'All categories' : category}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Loading */}
        {loading && (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="h-7 w-7 animate-spin text-ink-400" />
            <span className="ml-3 text-ink-600">Loading devices...</span>
          </div>
        )}

        {/* Error */}
        {error && (
          <div className="mt-6 rounded-2xl border border-red-200 bg-red-50 p-5">
            <p className="text-red-600">{error}</p>
          </div>
        )}

        {/* Results count */}
        {!loading && !error && (
          <p className="mb-5 mt-6 text-sm text-ink-600">
            Showing <span className="font-semibold text-ink-1000">{phones.length}</span>
            {totalDevices > 0 ? ` of ${totalDevices}` : ''} phones
          </p>
        )}

        {/* Grid */}
        {!loading && !error && (
          <>
            {displayedPhones.length > 0 ? (
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4 xl:grid-cols-5">
                {displayedPhones.map((phone) => (
                  <DeviceCard key={phone._id} device={phone} />
                ))}
              </div>
            ) : (
              <div className="rounded-3xl bg-ink-100 px-6 py-16 text-center">
                <p className="text-lg font-semibold text-ink-1000">No devices found</p>
                <p className="mt-1 text-sm text-ink-600">Try another search term, brand or category.</p>
              </div>
            )}

            {loadingMore && (
              <div className="flex items-center justify-center py-8">
                <Loader2 className="h-5 w-5 animate-spin text-ink-400" />
                <span className="ml-2 text-sm text-ink-600">Loading more devices...</span>
              </div>
            )}

            {/* Infinite scroll trigger */}
            <div ref={observerTarget} className="h-10" />
          </>
        )}
      </div>

      <Footer />
    </div>
  );
}
