import { Link } from 'react-router-dom';
import { deviceImage, onDeviceImageError } from '../data/deviceImages';
import { phonePath, shortName } from '../seo/phones';
import { pounds } from '../seo/prices';
import { CatalogueDevice } from '../services/catalogue';

/** Phone photo with the most it can fetch today. */
export default function PhoneTile({ device, price }: { device: CatalogueDevice; price: number }) {
  return (
    <Link
      to={phonePath(device)}
      className="group flex h-full flex-col overflow-hidden rounded-3xl border border-transparent bg-ink-100 p-4 transition-colors hover:border-brand sm:p-5"
    >
      <img
        src={deviceImage(device.image)}
        alt={device.imageAlt || device.name}
        width={800}
        height={800}
        loading="lazy"
        className="aspect-square w-full object-contain transition-transform duration-300 group-hover:scale-[1.04]"
        onError={onDeviceImageError}
      />
      <h3 className="mt-3 text-sm font-semibold leading-snug text-ink-1000 sm:text-base">{shortName(device.name)}</h3>
      {price > 0 && (
        <p className="mt-auto pt-1 text-sm text-ink-600">
          Up to <span className="text-lg font-bold text-brand-700 sm:text-xl">{pounds(price)}</span>
        </p>
      )}
    </Link>
  );
}
