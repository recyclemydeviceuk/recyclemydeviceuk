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

/** Listing card: the phone and its name. */
export default function DeviceCard({ device }: DeviceCardProps) {
  return (
    <Link
      to={`/phone/${device._id}`}
      className="group flex h-full flex-col rounded-3xl border border-white/[0.07] bg-white/[0.03] p-5 transition-colors hover:border-brand/50 sm:p-6"
    >
      <div className="flex aspect-square items-center justify-center">
        <DeviceImage
          src={device.image}
          alt=""
          loading="lazy"
          className="h-full w-full object-contain transition-transform duration-300 group-hover:scale-105"
        />
      </div>
      <h3 className="mt-5 text-center font-sans text-sm font-semibold leading-snug tracking-normal text-white sm:text-base">
        {device.name}
      </h3>
    </Link>
  );
}
