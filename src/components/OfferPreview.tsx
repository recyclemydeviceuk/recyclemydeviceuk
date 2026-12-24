import { Link } from 'react-router-dom';
import { devicePicture, onDeviceImageError } from '../data/deviceImages';
import { payText } from '../data/offer';
import { phonePath } from '../seo/phones';
import { offersFor, USUAL_CONDITION } from '../seo/prices';
import { CatalogueDevice, pickDevices } from '../services/catalogue';
import { AllPrices } from '../services/livePrices';

// The hero shows an iPhone, so this card uses a Samsung: newest Ultra first.
const PREFERRED = [/s26 ultra/i, /s25 ultra/i, /s24 ultra/i];

export interface OfferPreviewProps {
  /** Null while the phone list is loading. */
  devices: CatalogueDevice[] | null;
  prices: AllPrices;
}

/** A real phone with its live recycler offers, side by side. */
export default function OfferPreview({ devices, prices }: OfferPreviewProps) {
  const device = devices ? pickDevices(devices, PREFERRED)[0] || devices[0] : undefined;
  const offers = device ? offersFor(prices[device._id], device.storageOptions?.[0], USUAL_CONDITION).slice(0, 3) : [];
  const loading = devices === null || (Boolean(device) && Object.keys(prices).length === 0);

  if (!loading && !device) {
    return (
      <div className="card mx-auto w-full max-w-[480px] p-8 text-center">
        <p className="text-lg font-bold text-ink-1000">See what your phone is worth</p>
        <p className="mt-2 text-sm text-ink-600">Find your model to compare live offers.</p>
        <Link to="/sell-your-phone" className="btn-accent mt-6">
          Browse all phones
        </Link>
      </div>
    );
  }

  return (
    <div className="card mx-auto w-full max-w-[480px] overflow-hidden" aria-busy={loading}>
      <div className="flex h-64 items-center justify-center overflow-hidden bg-ink-100 sm:h-80">
        {device && (
          <img
            {...devicePicture(device.image, '320px')}
            alt={device.name}
            loading="lazy"
            className="h-full w-full object-contain"
            onError={onDeviceImageError}
          />
        )}
      </div>

      <div className="p-5 sm:p-6">
        {device ? (
          <>
            <h3 className="text-lg font-bold text-ink-1000">{device.name}</h3>
            <p className="mt-0.5 text-sm text-ink-600">
              {[device.storageOptions?.[0], `${USUAL_CONDITION} condition`].filter(Boolean).join(' · ')}
            </p>
          </>
        ) : (
          <div className="h-12 w-48 animate-pulse rounded-lg bg-ink-100" />
        )}

        {loading ? (
          <div className="mt-4 space-y-2">
            <div className="h-16 animate-pulse rounded-xl bg-ink-100" />
            <div className="h-16 animate-pulse rounded-xl bg-ink-100" />
          </div>
        ) : offers.length > 0 ? (
          <ul className="mt-4 space-y-2">
            {offers.map((offer, index) => {
              const isBest = index === 0 && offers.length > 1 && offer.price > offers[1].price;
              return (
                <li
                  key={offer.recycler.id}
                  className={`flex h-16 items-center gap-3 rounded-xl border px-4 ${
                    isBest ? 'border-brand' : 'border-ink-200'
                  }`}
                >
                  <span className="flex h-9 w-9 flex-shrink-0 items-center justify-center overflow-hidden rounded-full border border-ink-200 bg-white text-xs font-bold text-ink-1000">
                    {offer.recycler.logo ? (
                      <img src={offer.recycler.logo} alt="" width={36} height={36} loading="lazy" className="h-full w-full object-contain" />
                    ) : (
                      offer.recycler.name.substring(0, 2).toUpperCase()
                    )}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-semibold text-ink-1000">{offer.recycler.name}</span>
                    <span className="block truncate text-xs text-ink-600">
                      {isBest && <span className="font-semibold text-brand-700">Best price · </span>}
                      {payText(offer.recycler.offer)}
                    </span>
                  </span>
                  <span className="text-xl font-bold tracking-tight text-ink-1000">£{Math.round(offer.price)}</span>
                </li>
              );
            })}
          </ul>
        ) : null}

        {device && (
          <Link to={phonePath(device)} className="btn-accent mt-4 w-full">
            Compare offers
          </Link>
        )}
      </div>
    </div>
  );
}
