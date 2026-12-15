import { ArrowRight } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { deviceImage, onDeviceImageError } from '../data/deviceImages';
import { CatalogueDevice, getCatalogue, getOffers, pickDevices } from '../services/catalogue';

interface Range {
  title: string;
  search: string;
  /** The first phone is the one the price is quoted for. */
  phones: RegExp[];
}

const RANGES: Range[] = [
  { title: 'iPhone Pro', search: 'Pro', phones: [/^iphone 18 pro max$/i, /^iphone 17 pro$/i, /^iphone 16 pro$/i] },
  { title: 'Galaxy Ultra', search: 'Ultra', phones: [/galaxy s26 ultra$/i, /galaxy s25 ultra$/i] },
  { title: 'Galaxy Z', search: 'Galaxy Z', phones: [/galaxy z fold 8 ultra$/i] },
];

interface RangeTile extends Range {
  devices: CatalogueDevice[];
  price: number | null;
}

/** Photo-led tiles for the ranges worth the most, each with a live top price. */
export default function PhoneRanges() {
  const [tiles, setTiles] = useState<RangeTile[]>([]);
  const [total, setTotal] = useState(0);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      try {
        const catalogue = await getCatalogue();
        const base = RANGES.map((range) => ({ ...range, devices: pickDevices(catalogue, range.phones), price: null }));
        if (cancelled) return;
        setFailed(base.some((tile) => tile.devices.length === 0));
        setTotal(catalogue.length);
        setTiles(base);

        const priced = await Promise.all(
          base.map(async (tile) => {
            const lead = tile.devices[0];
            if (!lead) return tile;
            const storage = lead.storageOptions?.[lead.storageOptions.length - 1];
            const offers = await getOffers(lead._id, storage, 'Excellent').catch(() => []);
            return { ...tile, price: offers[0]?.price ?? null };
          }),
        );
        if (!cancelled) setTiles(priced);
      } catch (error) {
        console.error('Error loading the phone ranges:', error);
        if (!cancelled) setFailed(true);
      }
    };

    load();
    return () => {
      cancelled = true;
    };
  }, []);

  if (failed) return null;

  // Hold the space while loading so the page does not jump.
  if (tiles.length === 0) {
    return (
      <div className="site-container py-16 sm:py-24" aria-hidden="true">
        <div className="h-[1400px] animate-pulse rounded-4xl bg-ink-100 lg:h-[822px]" />
      </div>
    );
  }

  const [pro, ultra, fold] = tiles;

  const renderText = (tile: RangeTile) => (
    <div className="relative z-10">
      <h3 className="text-2xl font-bold tracking-tight text-ink-1000 sm:text-3xl">{tile.title}</h3>
      <p className="mt-2 text-sm text-ink-600">{tile.devices[0].name.replace(/^Samsung /, '')}</p>
      <p className="min-h-[1.75rem] text-lg font-bold text-brand-700 sm:text-xl">
        {tile.price && `Up to £${Math.round(tile.price).toLocaleString('en-GB')}`}
      </p>
    </div>
  );

  const renderPhone = (device: CatalogueDevice, className: string) => (
    <img
      key={device._id}
      src={deviceImage(device.image)}
      alt={device.name}
      width={800}
      height={800}
      loading="lazy"
      className={`object-contain ${className}`}
      onError={onDeviceImageError}
    />
  );

  const tileClass =
    'group relative flex flex-col overflow-hidden rounded-4xl border border-transparent bg-ink-100 p-6 transition-colors hover:border-brand sm:p-8';
  const linkTo = (tile: RangeTile) => `/sell-your-phone?search=${encodeURIComponent(tile.search)}`;

  return (
    <section className="site-container py-16 sm:py-24" aria-labelledby="phone-ranges">
      <div className="mb-8 max-w-2xl sm:mb-10">
        <h2 id="phone-ranges" className="section-title">
          Got one of these in a drawer?
        </h2>
        <p className="mt-3 text-ink-600 sm:text-lg">See what it could bring you today, based on live offers.</p>
      </div>

      <div className="grid gap-3 sm:gap-4 lg:grid-cols-4 lg:grid-rows-[340px,340px]">
        <Link to={linkTo(pro)} className={`${tileClass} min-h-[400px] lg:col-span-2 lg:row-span-2`}>
          {renderText(pro)}
          <div className="pointer-events-none mx-auto my-auto flex w-full max-w-[540px] items-center justify-center">
            {pro.devices[2] && renderPhone(pro.devices[2], 'w-[60%] shrink-0')}
            {renderPhone(pro.devices[0], 'relative z-10 -mx-[55%] w-[90%] shrink-0')}
            {pro.devices[1] && renderPhone(pro.devices[1], 'w-[60%] shrink-0')}
          </div>
        </Link>

        <Link to={linkTo(ultra)} className={`${tileClass} min-h-[340px] lg:col-span-2`}>
          {renderText(ultra)}
          <div className="pointer-events-none mt-auto flex justify-end sm:absolute sm:inset-y-0 sm:right-4 sm:items-center">
            {ultra.devices[1] && renderPhone(ultra.devices[1], 'hidden h-60 w-60 sm:-mr-[136px] sm:block')}
            {renderPhone(ultra.devices[0], 'relative z-10 mx-auto h-60 w-60 sm:mx-0 sm:h-[280px] sm:w-[280px]')}
          </div>
        </Link>

        <Link to={linkTo(fold)} className={`${tileClass} min-h-[340px]`}>
          {renderText(fold)}
          <div className="pointer-events-none mt-auto flex justify-center">
            {renderPhone(fold.devices[0], 'h-48 w-48')}
          </div>
        </Link>

        <Link
          to="/sell-your-phone"
          className="group flex min-h-[220px] flex-col justify-between rounded-4xl bg-brand p-6 text-white transition-colors hover:bg-brand-600 sm:p-8"
        >
          <h3 className="text-2xl font-bold leading-tight tracking-tight">
            Have something else? Browse all {total} phones
          </h3>
          <span className="flex h-12 w-12 items-center justify-center rounded-full bg-white text-brand-700 transition-transform group-hover:translate-x-1">
            <ArrowRight aria-hidden="true" className="h-5 w-5" />
          </span>
        </Link>
      </div>
    </section>
  );
}
