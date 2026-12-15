import { useState, useRef, useEffect } from 'react';
import { Search, Loader2 } from 'lucide-react';
import { useSearchParams } from 'react-router-dom';
import Header from '../components/Header';
import Footer from '../components/Footer';
import PageIntro from '../components/PageIntro';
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
  const [selectedBrand, setSelectedBrand] = useState(searchParams.get('brand') || 'All');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState(searchParams.get('search') || '');
  const [phones, setPhones] = useState<Phone[]>([]);
  const [brands, setBrands] = useState<string[]>(['All']);
  const [categories, setCategories] = useState<string[]>(['All']);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const observerTarget = useRef<HTMLDivElement>(null);
  
  const DEVICES_PER_PAGE = 20; // 5 rows × 4 devices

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
          sortBy: 'name',
        });

        if (devicesResponse.success) {
          setPhones(devicesResponse.data);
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
          sortBy: 'name',
        })) as unknown as ApiResult<Phone[]>;

        if (devicesResponse.success) {
          const list = devicesResponse.data || [];
          setPhones(list);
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
  }, [selectedBrand, selectedCategory, searchQuery]);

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
        sortBy: 'name',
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
  }, [hasMore, loading, loadingMore, page, selectedBrand, searchQuery]);

  const filterClass = (active: boolean) =>
    `flex-shrink-0 whitespace-nowrap border-b-2 pb-1 font-medium transition-colors ${
      active ? 'border-brand text-white' : 'border-transparent text-night-400 hover:text-white'
    }`;

  return (
    <div className="min-h-screen bg-night-950">
      <Header />

      <main>
        <PageIntro title="Which phone are you selling?" />

        <div className="site-container pt-8 sm:pt-10">
          <label className="flex h-14 max-w-lg items-center gap-3 rounded-full border border-white/10 bg-night-900 px-6 transition-colors focus-within:border-brand/60">
            <Search className="h-5 w-5 flex-shrink-0 text-night-400" />
            <input
              type="text"
              placeholder="Search by model"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-transparent text-white placeholder:text-night-400 focus:outline-none"
              aria-label="Search phones"
            />
          </label>

          <div className="scrollbar-hide -mx-4 mt-8 flex gap-6 overflow-x-auto px-4 sm:mx-0 sm:px-0">
            {brands.map((brand) => (
              <button
                key={brand}
                type="button"
                onClick={() => setSelectedBrand(brand)}
                className={filterClass(selectedBrand === brand)}
                aria-pressed={selectedBrand === brand}
              >
                {brand}
              </button>
            ))}
          </div>

          {/* Only useful once the catalogue has more than one category */}
          {categories.length > 2 && (
            <div className="scrollbar-hide -mx-4 mt-5 flex gap-6 overflow-x-auto px-4 text-sm sm:mx-0 sm:px-0">
              {categories.map((category) => (
                <button
                  key={category}
                  type="button"
                  onClick={() => setSelectedCategory(category)}
                  className={filterClass(selectedCategory === category)}
                  aria-pressed={selectedCategory === category}
                >
                  {category === 'All' ? 'All types' : category}
                </button>
              ))}
            </div>
          )}

          <div className="mt-8">
            {loading ? (
              <div className="flex justify-center py-24">
                <Loader2 className="h-8 w-8 animate-spin text-night-500" aria-label="Loading phones" />
              </div>
            ) : error ? (
              <p className="py-12 text-red-300">{error}</p>
            ) : phones.length === 0 ? (
              <p className="py-12 text-lg text-night-300">No phones found. Try another name.</p>
            ) : (
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-5 lg:grid-cols-4">
                {phones.map((phone) => (
                  <DeviceCard key={phone._id} device={phone} />
                ))}
              </div>
            )}

            {loadingMore && (
              <div className="flex justify-center py-8">
                <Loader2 className="h-6 w-6 animate-spin text-night-500" aria-label="Loading more phones" />
              </div>
            )}

            {/* Infinite scroll trigger */}
            <div ref={observerTarget} className="h-10" />
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
