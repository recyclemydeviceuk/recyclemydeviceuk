import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { deviceImage, onDeviceImageError } from '../data/deviceImages';
import { CatalogueDevice, getCatalogue, getOffers, pickDevices } from '../services/catalogue';

const FEATURED = [/^iphone 16 pro$/i, /^iphone 15$/i, /galaxy s24$/i, /galaxy z flip 7$/i];

const CONDITIONS = [
  { name: 'Excellent', description: 'Perfect, no signs of use' },
  { name: 'Good', description: 'Minor scratches, fully working' },
  { name: 'Fair', description: 'Visible wear but functional' },
  { name: 'Poor', description: 'Heavy wear or minor damage' },
];

/** Pick a phone and see today's best live offer for each condition. */
export default function PriceByCondition() {
  const [devices, setDevices] = useState<CatalogueDevice[]>([]);
  const [activeId, setActiveId] = useState('');
  const [failed, setFailed] = useState(false);
  // Best price per condition, kept per phone so switching back is instant. Null means no offer.
  const [prices, setPrices] = useState<Record<string, (number | null)[]>>({});

  useEffect(() => {
    getCatalogue()
      .then((catalogue) => {
        const picked = pickDevices(catalogue, FEATURED);
        const shown = picked.length > 0 ? picked : catalogue.slice(0, 4);
        setDevices(shown);
        setActiveId(shown[0]?._id || '');
        setFailed(shown.length === 0);
      })
      .catch((error) => {
        console.error('Error loading prices by condition:', error);
        setFailed(true);
      });
  }, []);

  const active = devices.find((device) => device._id === activeId);
  const activePrices = prices[activeId];

  useEffect(() => {
    if (!active || activePrices) return;
    let cancelled = false;

    Promise.all(
      CONDITIONS.map(({ name }) =>
        getOffers(active._id, active.storageOptions?.[0], name)
          .then((offers) => offers[0]?.price ?? null)
          .catch(() => null),
      ),
    ).then((best) => {
      if (!cancelled) setPrices((current) => ({ ...current, [active._id]: best }));
    });

    return () => {
      cancelled = true;
    };
  }, [active, activePrices]);

  if (failed) return null;

  // Hold the space while loading so the page does not jump.
  if (!active) {
    return (
      <div className="bg-ink-100 py-16 sm:py-24" aria-hidden="true">
        <div className="site-container">
          <div className="h-[1080px] animate-pulse rounded-4xl bg-white lg:h-[707px]" />
        </div>
      </div>
    );
  }

  const highest = Math.max(1, ...(activePrices || []).map((price) => price || 0));

  return (
    <section className="bg-ink-100 py-16 sm:py-24" aria-labelledby="price-by-condition">
      <div className="site-container grid items-center gap-8 lg:grid-cols-2 lg:gap-16">
        {/* Phone */}
        <div className="rounded-4xl bg-white p-4 sm:p-6">
          <div className="mx-auto aspect-square w-full max-w-[460px]">
            <img
              key={active._id}
              src={deviceImage(active.image)}
              alt={active.name}
              width={800}
              height={800}
              loading="lazy"
              className="h-full w-full object-contain"
              onError={onDeviceImageError}
            />
          </div>
          <div className="mt-2 grid grid-cols-4 gap-2 sm:gap-3" role="group" aria-label="Choose a phone">
            {devices.map((device) => {
              const selected = device._id === activeId;
              return (
                <button
                  key={device._id}
                  type="button"
                  onClick={() => setActiveId(device._id)}
                  aria-pressed={selected}
                  className={`rounded-2xl border-2 bg-ink-100 p-1.5 transition-colors sm:p-2 ${
                    selected ? 'border-brand' : 'border-transparent hover:border-ink-300'
                  }`}
                >
                  <img
                    src={deviceImage(device.image)}
                    alt=""
                    width={800}
                    height={800}
                    loading="lazy"
                    className="aspect-square w-full object-contain"
                    onError={onDeviceImageError}
                  />
                  <span className="mt-1 block text-[11px] font-semibold leading-tight text-ink-1000 sm:text-xs">
                    {device.name.replace(/^Samsung /, '')}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Prices */}
        <div>
          <h2 id="price-by-condition" className="section-title">
            Scratched or spotless, see what it’s worth
          </h2>
          <p className="mt-3 max-w-lg text-ink-600 sm:text-lg">
            Today’s best offer for {active.name.replace(/^(?=iPhone|Samsung)/, 'the ')}
            {active.storageOptions?.[0] ? ` ${active.storageOptions[0]}` : ''} in every condition.
          </p>

          <ul className="mt-8 divide-y divide-ink-200 border-y border-ink-200">
            {CONDITIONS.map(({ name, description }, index) => {
              const price = activePrices?.[index];
              return (
                <li key={name} className="py-4 sm:py-5">
                  <div className="flex items-end justify-between gap-4">
                    <div>
                      <p className="text-lg font-bold text-ink-1000">{name}</p>
                      <p className="text-sm text-ink-600">{description}</p>
                    </div>
                    {activePrices ? (
                      <p className="text-2xl font-bold tracking-tight text-ink-1000 sm:text-3xl">
                        {price ? `£${Math.round(price)}` : <span className="text-sm text-ink-500">No offer today</span>}
                      </p>
                    ) : (
                      <span className="h-8 w-20 animate-pulse rounded-lg bg-ink-200" />
                    )}
                  </div>
                  <div className="mt-3 h-2 overflow-hidden rounded-full bg-ink-200" aria-hidden="true">
                    <div
                      className="h-full rounded-full bg-brand transition-all duration-500"
                      style={{ width: `${((price || 0) / highest) * 100}%` }}
                    />
                  </div>
                </li>
              );
            })}
          </ul>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link to={`/phone/${active._id}`} className="btn-accent">
              See all offers
            </Link>
            <Link to="/sell-your-phone" className="btn-outline">
              Find a different phone
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
