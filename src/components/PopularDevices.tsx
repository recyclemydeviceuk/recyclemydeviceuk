import { useState } from 'react';
import { Link } from 'react-router-dom';
import { brandPath } from '../seo/phones';
import { CatalogueDevice } from '../services/catalogue';
import DeviceCard from './DeviceCard';

interface PopularDevicesProps {
  brands: string[];
  /** Newest first */
  devices: CatalogueDevice[];
}

const DEVICES_SHOWN = 10;

/** Popular phones with brand pill tabs (one section instead of one per brand). */
export default function PopularDevices({ brands, devices }: PopularDevicesProps) {
  const [chosenBrand, setActiveBrand] = useState('');
  const activeBrand = chosenBrand || brands[0];
  const shown = devices.filter((device) => device.brand?.name === activeBrand).slice(0, DEVICES_SHOWN);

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

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-5">
        {shown.map((device, index) => (
          // Six is plenty on a phone; the button below leads to the rest.
          <div key={device._id} className={index >= 6 ? 'hidden sm:block' : ''}>
            <DeviceCard device={device} />
          </div>
        ))}
      </div>

      <div className="mt-8 flex justify-center">
        <Link to={brandPath(activeBrand)} className="btn-outline">
          View all {activeBrand} phones
        </Link>
      </div>
    </section>
  );
}
