import { ArrowUpRight } from 'lucide-react';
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
  const opaque = isOpaqueImage(src);
  return (
    <img
      src={src || FALLBACK_DEVICE_IMAGE}
      alt={alt}
      loading={loading}
      className={
        opaque
          ? `${className} !h-auto !w-auto max-h-full max-w-full rounded-2xl bg-white p-1.5`
          : `${className} drop-shadow-[0_18px_30px_rgba(0,0,0,0.55)]`
      }
      onError={(e) => {
        e.currentTarget.src = FALLBACK_DEVICE_IMAGE;
      }}
    />
  );
}

interface DeviceCardProps {
  device: DeviceCardData;
}

/** Listing card: product shot on a lit stage, name and storage below. */
export default function DeviceCard({ device }: DeviceCardProps) {
  const storage = device.storageOptions?.filter(Boolean) ?? [];

  return (
    <Link
      to={`/phone/${device._id}`}
      className="group relative flex h-full flex-col overflow-hidden rounded-3xl border border-white/[0.07] bg-gradient-to-b from-white/[0.05] to-white/[0.015] transition-all duration-300 hover:-translate-y-1 hover:border-brand/40 hover:shadow-[0_20px_50px_-12px_rgba(197,237,136,0.25)]"
    >
      {/* Stage */}
      <div className="relative flex aspect-[5/4] items-center justify-center overflow-hidden px-5 pt-5">
        <div
          aria-hidden="true"
          className="glow-lime absolute left-1/2 top-1/2 h-40 w-40 -translate-x-1/2 -translate-y-1/2 opacity-40 transition-opacity duration-300 group-hover:opacity-100"
        />
        <DeviceImage
          src={device.image}
          alt={device.name}
          loading="lazy"
          className="relative h-full w-full object-contain transition-transform duration-500 group-hover:scale-[1.06]"
        />
      </div>

      <div className="flex flex-1 flex-col px-4 pb-4 pt-3 sm:px-5 sm:pb-5">
        {device.brand?.name && (
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-night-500">{device.brand.name}</p>
        )}
        <h3 className="mt-1 line-clamp-2 text-sm font-semibold leading-snug text-white sm:text-[15px]">{device.name}</h3>
        <div className="mt-auto flex items-end justify-between gap-2 pt-3">
          <p className="truncate text-xs text-night-400">
            {storage.length === 0
              ? 'Compare offers'
              : storage.length > 3
                ? `${storage[0]} – ${storage[storage.length - 1]}`
                : storage.join(' · ')}
          </p>
          <span
            aria-hidden="true"
            className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full border border-white/10 text-night-200 transition-all duration-300 group-hover:border-brand group-hover:bg-brand group-hover:text-night-950"
          >
            <ArrowUpRight className="h-4 w-4" />
          </span>
        </div>
      </div>
    </Link>
  );
}
