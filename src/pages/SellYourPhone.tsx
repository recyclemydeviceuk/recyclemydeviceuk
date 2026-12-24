import { useState, useRef, useEffect } from 'react';
import { Search, ChevronDown, Check, Loader2 } from 'lucide-react';
import { Link, useSearchParams } from 'react-router-dom';
import Header from '../components/Header';
import PageExtras from '../components/page/PageExtras';
import PageHeading from '../components/page/PageHeading';
import Footer from '../components/Footer';
import DeviceCard from '../components/DeviceCard';
import Seo from '../seo/Seo';
import { useBuiltPageData } from '../seo/pageData';
import { phoneGroups, phonePath, shortName } from '../seo/phones';
import { absoluteUrl } from '../seo/site';
import { useCatalogue } from '../services/catalogue';

const PATH = '/sell-your-phone';
const unique = (values: (string | undefined)[]) => [...new Set(values.filter((value): value is string => Boolean(value)))];

export default function SellYourPhone() {
  const [searchParams] = useSearchParams();
  const [selectedBrand, setSelectedBrand] = useState(() => searchParams.get('brand') || 'All');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [sortBy, setSortBy] = useState('name');
  const [searchQuery, setSearchQuery] = useState(() => searchParams.get('search') || '');
  const [isSortOpen, setIsSortOpen] = useState(false);
  const { devices, failed } = useCatalogue(useBuiltPageData(PATH)?.devices);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Follow the link when it changes while this page is already open
  useEffect(() => {
    setSearchQuery(searchParams.get('search') || '');
    setSelectedBrand(searchParams.get('brand') || 'All');
  }, [searchParams]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsSortOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const catalogue = devices || [];
  const loading = !devices && !failed;
  const brands = ['All', ...unique(catalogue.map((phone) => phone.brand?.name))];
  const categories = ['All', ...unique(catalogue.map((phone) => phone.category))];
  const series = phoneGroups(catalogue).filter((group) => group.kind === 'series');

  const words = searchQuery.toLowerCase().split(/\s+/).filter(Boolean);
  const phones = catalogue
    .filter((phone) => selectedBrand === 'All' || phone.brand?.name.toLowerCase() === selectedBrand.toLowerCase())
    .filter((phone) => selectedCategory === 'All' || phone.category === selectedCategory)
    .filter((phone) => {
      const text = `${phone.brand?.name} ${phone.name}`.toLowerCase();
      return words.every((word) => text.includes(word));
    })
    .sort((a, b) => a.name.localeCompare(b.name, 'en', { numeric: true }) * (sortBy === 'name-desc' ? -1 : 1));

  const sortLabel = sortBy === 'name-desc' ? 'Name (Z-A)' : 'Name (A-Z)';

  return (
    <div className="min-h-screen bg-white">
      <Seo
        title="Sell Your Phone | Compare iPhone and Samsung Prices"
        description={`Choose from ${catalogue.length > 0 ? `${catalogue.length} iPhone and Samsung Galaxy models` : 'iPhone and Samsung Galaxy models'} and compare what UK recyclers will pay today. Free postage and bank transfer payment.`}
        path={PATH}
        crumbs={[
          { name: 'Home', path: '/' },
          { name: 'Sell Your Phone', path: PATH },
        ]}
        schema={[
          {
            '@type': 'ItemList',
            name: 'Phones you can sell',
            numberOfItems: catalogue.length,
            itemListElement: catalogue.map((phone, index) => ({
              '@type': 'ListItem',
              position: index + 1,
              name: phone.name,
              url: absoluteUrl(phonePath(phone)),
            })),
          },
        ]}
      />
      <Header />

      <main className="site-container pt-6 sm:pt-10">
        {/* Breadcrumb */}
        <nav className="mb-4 flex items-center gap-2 text-sm text-ink-500" aria-label="Breadcrumb">
          <Link to="/" className="transition-colors hover:text-brand-700">Home</Link>
          <span>/</span>
          <span className="font-medium text-ink-1000">Sell Your Phone</span>
        </nav>

        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-ink-1000 sm:text-4xl lg:text-5xl">
              <PageHeading>
                Sell Your Phone
              </PageHeading>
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

          {categories.length > 2 && (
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
        {failed && (
          <div className="mt-6 rounded-2xl border border-red-200 bg-red-50 p-5">
            <p className="text-red-600">We couldn’t load the phones. Please refresh the page to try again.</p>
          </div>
        )}

        {/* Results count */}
        {devices && (
          <p className="mb-5 mt-6 text-sm text-ink-600">
            Showing <span className="font-semibold text-ink-1000">{phones.length}</span> of {catalogue.length} phones
          </p>
        )}

        {/* Grid */}
        {devices && (
          <>
            {phones.length > 0 ? (
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4 xl:grid-cols-5">
                {phones.map((phone, index) => (
                  <DeviceCard key={phone._id} device={phone} first={index < 4} />
                ))}
              </div>
            ) : (
              <div className="rounded-3xl bg-ink-100 px-6 py-16 text-center">
                <p className="text-lg font-semibold text-ink-1000">No devices found</p>
                <p className="mt-1 text-sm text-ink-600">Try another search term, brand or category.</p>
              </div>
            )}

            <section className="pt-16 sm:pt-24" aria-labelledby="browse-series">
              <h2 id="browse-series" className="section-title mb-6">
                Browse by series
              </h2>
              <div className="flex flex-wrap gap-2 sm:gap-3">
                {series.map((group) => (
                  <Link key={group.slug} to={`/sell/${group.slug}`} className="pill pill-off min-h-11">
                    {shortName(group.name)}
                  </Link>
                ))}
              </div>
            </section>
          </>
        )}
        <PageExtras inset={false} />
      </main>

      <Footer />
    </div>
  );
}
