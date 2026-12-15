import { ArrowRight } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { deviceImage, onDeviceImageError } from '../data/deviceImages';
import { CatalogueDevice, getCatalogue, pickDevices } from '../services/catalogue';

interface BrandShowcaseProps {
  brands: string[];
}

// Recognisable recent phones for the artwork. Brands without a list use their newest models.
const BRAND_ARTWORK: Record<string, RegExp[]> = {
  Apple: [/^iphone 17$/i, /^iphone 18 pro max$/i],
  Samsung: [/galaxy z flip 8$/i, /galaxy s26 ultra$/i],
};

/** "Sell by brand" cards: brand name on the left, two of its phones on the right. */
export default function BrandShowcase({ brands }: BrandShowcaseProps) {
  const [devices, setDevices] = useState<CatalogueDevice[]>([]);

  useEffect(() => {
    getCatalogue()
      .then(setDevices)
      .catch((error) => console.error('Error loading the brand cards:', error));
  }, []);

  if (brands.length === 0) return null;

  return (
    <section className="site-container py-14 sm:py-20" aria-labelledby="sell-by-brand">
      <div className="mb-8 flex items-end justify-between gap-4">
        <div>
          <h2 id="sell-by-brand" className="section-title">
            Sell by Brand
          </h2>
          <p className="mt-2 text-ink-600">Pick your phone’s maker to see every model we compare.</p>
        </div>
        <Link to="/sell-your-phone" className="link-underline hidden whitespace-nowrap text-sm sm:inline">
          View all phones
        </Link>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 sm:gap-4">
        {brands.map((brand) => {
          const models = devices.filter((device) => device.brand?.name === brand);
          const preferred = pickDevices(models, BRAND_ARTWORK[brand] || []);
          const artwork = preferred.length > 0 ? preferred : models.slice(0, 2);
          return (
            <Link
              key={brand}
              to={`/sell-your-phone?brand=${encodeURIComponent(brand)}`}
              className="group relative flex h-56 overflow-hidden rounded-3xl border border-transparent bg-ink-100 p-6 transition-colors hover:border-brand sm:h-72 sm:p-8 lg:h-80"
            >
              <div className="relative z-10 flex flex-col">
                <h3 className="text-2xl font-bold tracking-tight text-ink-1000 sm:text-3xl">{brand}</h3>
                {models.length > 0 && <p className="mt-1 text-sm text-ink-600">{models.length} models</p>}
                <span className="mt-auto flex h-11 w-11 items-center justify-center rounded-full bg-brand text-white transition-transform group-hover:translate-x-1">
                  <ArrowRight aria-hidden="true" className="h-5 w-5" />
                </span>
              </div>
              <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center lg:right-1">
                {artwork.map((device, index) => (
                  <img
                    key={device._id}
                    src={deviceImage(device.image)}
                    alt=""
                    width={800}
                    height={800}
                    loading="lazy"
                    className={`h-48 w-48 object-contain sm:h-52 sm:w-52 lg:h-64 lg:w-64 ${
                      index < artwork.length - 1 ? 'hidden lg:block' : artwork.length > 1 ? 'lg:-ml-[100px]' : ''
                    }`}
                    onError={onDeviceImageError}
                  />
                ))}
              </div>
            </Link>
          );
        })}
      </div>

      <Link to="/sell-your-phone" className="link-underline mt-6 inline-block text-sm sm:hidden">
        View all phones
      </Link>
    </section>
  );
}
