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

/** JPGs carry a white background, so they are framed as a photo rather than floated on the dark. */
const isOpaqueImage = (url?: string) => !!url && /\.(jpe?g)(\?|$)/i.test(url);

interface DeviceImageProps {
  src?: string;
  alt: string;
  className?: string;
  loading?: 'lazy' | 'eager';
}

/** Product shot with a fallback image and dark-theme handling for white-background photos. */
export function DeviceImage({ src, alt, className = '', loading }: DeviceImageProps) {
  return (
    <img
      src={src || FALLBACK_DEVICE_IMAGE}
      alt={alt}
      loading={loading}
      className={
        isOpaqueImage(src) ? `${className} !h-auto !w-auto max-h-full max-w-full rounded-lg bg-white p-1` : className
      }
      onError={(e) => {
        e.currentTarget.src = FALLBACK_DEVICE_IMAGE;
      }}
    />
  );
}

/** Listing card: product shot, name and storage. */
export default function DeviceCard({ device }: { device: DeviceCardData }) {
  const storage = device.storageOptions?.filter(Boolean) ?? [];

  return (
    <Link
      to={`/phone/${device._id}`}
      className="flex h-full flex-col rounded-xl border border-night-800 bg-night-900 p-4 transition-colors hover:border-night-600 sm:p-5"
    >
      <div className="flex aspect-square min-h-0 items-center justify-center overflow-hidden p-2">
        <DeviceImage src={device.image} alt="" loading="lazy" className="h-full w-full object-contain" />
      </div>
      <h3 className="mt-4 line-clamp-2 text-sm font-medium leading-snug text-white">{device.name}</h3>
      <p className="mt-1 truncate text-xs text-night-400">
        {storage.length === 0
          ? 'Compare offers'
          : storage.length > 2
            ? `${storage[0]} to ${storage[storage.length - 1]}`
            : storage.join(', ')}
      </p>
    </Link>
  );
}
