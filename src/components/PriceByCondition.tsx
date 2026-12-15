import { useState } from 'react';
import { Link } from 'react-router-dom';
import { deviceImage, onDeviceImageError } from '../data/deviceImages';
import { phonePath } from '../seo/phones';
import { bestPrice, CONDITION_MEANING, CONDITIONS } from '../seo/prices';
import { CatalogueDevice, pickDevices } from '../services/catalogue';
import { AllPrices } from '../services/livePrices';

const FEATURED = [/^iphone 16 pro$/i, /^iphone 15$/i, /galaxy s24$/i, /galaxy z flip 7$/i];

/** Pick a phone and see today's best live offer for each condition. */
export default function PriceByCondition({ devices: catalogue, prices }: { devices: CatalogueDevice[]; prices: AllPrices }) {
  const [activeId, setActiveId] = useState('');
  const picked = pickDevices(catalogue, FEATURED);
  const devices = picked.length > 0 ? picked : catalogue.slice(0, 4);
  const active = devices.find((device) => device._id === activeId) || devices[0];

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

  const pricesLoaded = Object.keys(prices).length > 0;
  const pricesFor = (device: CatalogueDevice) =>
    CONDITIONS.map((name) => bestPrice(prices[device._id], device.storageOptions?.[0], name)?.price || 0);
  const activePrices = devices.map(pricesFor)[devices.indexOf(active)];
  const highest = Math.max(1, ...activePrices);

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
              const selected = device._id === active._id;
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
            {CONDITIONS.map((name, index) => {
              const price = activePrices[index];
              return (
                <li key={name} className="py-4 sm:py-5">
                  <div className="flex items-end justify-between gap-4">
                    <div>
                      <p className="text-lg font-bold text-ink-1000">{name}</p>
                      <p className="text-sm text-ink-600">{CONDITION_MEANING[name]}</p>
                    </div>
                    {pricesLoaded ? (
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
                      style={{ width: `${(price / highest) * 100}%` }}
                    />
                  </div>
                </li>
              );
            })}
          </ul>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link to={phonePath(active)} className="btn-accent">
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
