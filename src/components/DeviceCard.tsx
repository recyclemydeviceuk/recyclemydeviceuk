import { Link } from 'react-router-dom';
import { devicePicture, onDeviceImageError } from '../data/deviceImages';
import { phonePath } from '../seo/phones';

export interface DeviceCardData {
  _id: string;
  name: string;
  slug?: string;
  image?: string;
  imageAlt?: string;
  brand?: { name?: string };
  storageOptions?: string[];
}

interface DeviceCardProps {
  device: DeviceCardData;
  /** On screen as soon as the page opens, so its photo shouldn't wait. */
  first?: boolean;
}

/** Listing card: phone on a soft grey square, details underneath. Every photo sits at the same height. */
export default function DeviceCard({ device, first }: DeviceCardProps) {
  const storage = device.storageOptions?.filter(Boolean) ?? [];

  return (
    <Link
      to={phonePath(device)}
      className="group flex h-full flex-col overflow-hidden rounded-2xl border border-ink-200 bg-white transition-all duration-200 hover:border-brand hover:shadow-soft"
    >
      <div className="aspect-square overflow-hidden bg-ink-100 p-1.5 sm:p-2">
        <img
          {...devicePicture(device.image, '(min-width: 1024px) 230px, (min-width: 640px) 30vw, 45vw')}
          alt={device.imageAlt || device.name}
          loading={first ? undefined : 'lazy'}
          className="h-full w-full object-contain transition-transform duration-300 group-hover:scale-[1.04]"
          onError={onDeviceImageError}
        />
      </div>
      <div className="flex flex-1 flex-col p-4">
        <h3 className="line-clamp-2 text-sm font-semibold leading-snug text-ink-1000 sm:text-base">{device.name}</h3>
        {storage.length > 0 && (
          <p className="mt-1 truncate text-xs text-ink-500">
            {storage.length > 1 ? `${storage[0]} – ${storage[storage.length - 1]}` : storage[0]}
          </p>
        )}
        <div className="mt-auto flex items-center justify-between pt-4 text-xs font-semibold text-ink-1000">
          <span>Compare offers</span>
          <span
            aria-hidden="true"
            className="flex h-6 w-6 items-center justify-center rounded-full bg-ink-100 transition-colors group-hover:bg-brand group-hover:text-white"
          >
            →
          </span>
        </div>
      </div>
    </Link>
  );
}
