import { Link } from 'react-router-dom';

export const FALLBACK_DEVICE_IMAGE =
  'https://storage.googleapis.com/atomjuice-product-images/apple/iphone-16-pro/default.png';

export interface DeviceCardData {
  _id: string;
  name: string;
  image?: string;
  brand?: { name?: string };
  storageOptions?: string[];
}

interface DeviceCardProps {
  device: DeviceCardData;
}

/** Listing card: name top-left, product shot anchored to the bottom. */
export default function DeviceCard({ device }: DeviceCardProps) {
  const storage = device.storageOptions?.filter(Boolean) ?? [];

  return (
    <Link
      to={`/phone/${device._id}`}
      className="group flex h-full flex-col overflow-hidden rounded-2xl border border-ink-200 bg-white transition-all duration-200 hover:border-brand hover:shadow-soft"
    >
      <div className="px-4 pt-4 sm:px-5 sm:pt-5">
        <h3 className="line-clamp-2 text-sm font-semibold leading-snug text-ink-1000 sm:text-base">{device.name}</h3>
        {storage.length > 0 && (
          <p className="mt-1 truncate text-xs text-ink-500">
            {storage.length > 3 ? `${storage[0]} – ${storage[storage.length - 1]}` : storage.join(' · ')}
          </p>
        )}
      </div>
      <div className="mt-auto flex aspect-[5/4] items-end justify-center px-4 pt-3">
        <img
          src={device.image || FALLBACK_DEVICE_IMAGE}
          alt={device.name}
          loading="lazy"
          className="h-full w-full object-contain object-bottom transition-transform duration-300 group-hover:-translate-y-1.5"
          onError={(e) => {
            e.currentTarget.src = FALLBACK_DEVICE_IMAGE;
          }}
        />
      </div>
      <div className="flex items-center justify-between border-t border-ink-200 px-4 py-3 text-xs font-semibold text-ink-1000 sm:px-5">
        <span>Compare offers</span>
        <span
          aria-hidden="true"
          className="flex h-6 w-6 items-center justify-center rounded-full bg-ink-100 transition-colors group-hover:bg-brand group-hover:text-white"
        >
          →
        </span>
      </div>
    </Link>
  );
}
