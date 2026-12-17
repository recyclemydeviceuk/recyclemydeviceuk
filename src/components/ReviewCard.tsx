import { BadgeCheck } from 'lucide-react';
import { deviceImage, onDeviceImageError } from '../data/deviceImages';
import { SiteReview } from '../services/reviews';
import Stars from './Stars';

const reviewDate = (value: string) =>
  new Date(value).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Europe/London' });

/** One approved review: who sold what, when, to which recycler. */
export default function ReviewCard({ review }: { review: SiteReview }) {
  const { name, rating, comment, date, phone, phoneImage, storage, condition, recycler, reply } = review;

  return (
    <article className="card flex h-full flex-col p-5 sm:p-6">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="truncate font-bold text-ink-1000">{name}</h3>
          <p className="text-xs text-ink-500">
            <time dateTime={date}>{reviewDate(date)}</time>
          </p>
        </div>
        <Stars rating={rating} />
      </div>

      <p className="mt-2 inline-flex items-center gap-1.5 text-xs font-semibold text-brand-700">
        <BadgeCheck aria-hidden="true" className="h-4 w-4" />
        Verified sale
      </p>

      {comment && <p className="mt-3 whitespace-pre-line break-words text-sm leading-relaxed text-ink-700">{comment}</p>}

      {reply && (
        <div className="mt-4 rounded-xl bg-ink-100 px-4 py-3">
          <p className="text-xs font-semibold text-ink-1000">Reply from {recycler.name}</p>
          <p className="mt-1 whitespace-pre-line break-words text-sm leading-relaxed text-ink-600">{reply}</p>
        </div>
      )}

      <div className="mt-auto pt-5">
        <div className="flex items-center gap-3 border-t border-ink-200 pt-4">
          <span className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-xl bg-ink-100">
            <img
              src={deviceImage(phoneImage)}
              alt=""
              loading="lazy"
              className="h-full w-full object-contain"
              onError={onDeviceImageError}
            />
          </span>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-ink-1000">{phone}</p>
            <p className="truncate text-xs text-ink-500">
              {[storage, condition && `${condition} condition`].filter(Boolean).join(' · ')}
            </p>
            <p className="truncate text-xs text-ink-500">Sold to {recycler.name}</p>
          </div>
        </div>
      </div>
    </article>
  );
}
