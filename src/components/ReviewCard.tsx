import { BadgeCheck } from 'lucide-react';
import { useState } from 'react';
import { devicePicture, onDeviceImageError } from '../data/deviceImages';
import { SiteReview } from '../services/reviews';
import Stars from './Stars';

const day = (value?: string | null) =>
  value ? new Date(value).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Europe/London' }) : '';

/** One approved review: who sold what, when, to which recycler. */
export default function ReviewCard({ review, className = '' }: { review: SiteReview; className?: string }) {
  const { name, rating, comment, date, soldOn, phone, phoneImage, storage, condition, recycler, reply } = review;
  const [open, setOpen] = useState(false);
  // Long reviews start cut to four lines
  const long = comment.length > 170 || comment.split('\n').length > 4;

  return (
    <article className={`flex h-full flex-col rounded-3xl border border-ink-200 bg-white p-5 transition-shadow duration-300 hover:shadow-soft sm:p-6 ${className}`}>
      <div className="flex items-start justify-between gap-3">
        <h3 className="min-w-0 truncate text-lg font-bold text-ink-1000">{name}</h3>
        <span className="inline-flex flex-shrink-0 items-center gap-1 rounded-full bg-brand-50 px-2.5 py-1 text-xs font-semibold text-brand-700">
          <BadgeCheck aria-hidden="true" className="h-3.5 w-3.5" />
          Verified sale
        </span>
      </div>
      <p className="mt-0.5 text-sm text-ink-500">
        Reviewed <time dateTime={date}>{day(date)}</time>
      </p>

      <p className="mt-3 flex items-center gap-2">
        <Stars rating={rating} size="h-5 w-5" />
        <span aria-hidden="true" className="text-lg font-bold text-ink-1000">
          {rating}/5
        </span>
      </p>

      {comment && (
        <div className="mt-3">
          <p className={`whitespace-pre-line break-words leading-relaxed text-ink-800 ${long && !open ? 'line-clamp-4' : ''}`}>{comment}</p>
          {long && (
            <button
              type="button"
              onClick={() => setOpen(!open)}
              aria-expanded={open}
              className="mt-1.5 text-sm font-semibold text-ink-1000 underline underline-offset-4 hover:text-brand-700"
            >
              {open ? 'Show less' : 'Show more'}
            </button>
          )}
        </div>
      )}

      {reply && (
        <div className="mt-4 rounded-2xl bg-ink-100 px-4 py-3">
          <p className="text-xs font-semibold text-ink-1000">Reply from {recycler.name}</p>
          <p className="mt-1 whitespace-pre-line break-words text-sm leading-relaxed text-ink-600">{reply}</p>
        </div>
      )}

      <div className="mt-auto pt-5">
        <div className="flex items-center gap-3 rounded-2xl border border-ink-200 p-3">
          <span className="flex h-16 w-14 flex-shrink-0 items-center justify-center rounded-xl bg-ink-100 p-1.5">
            <img {...devicePicture(phoneImage, '56px')} alt="" loading="lazy" className="h-full w-full object-contain" onError={onDeviceImageError} />
          </span>
          <dl className="min-w-0 text-xs leading-5 text-ink-500">
            <div>
              <dt className="sr-only">Phone</dt>
              <dd className="truncate text-sm font-semibold text-ink-1000">{[phone, storage].filter(Boolean).join(' ')}</dd>
            </div>
            {condition && (
              <div className="flex gap-1">
                <dt>Condition</dt>
                <dd className="font-semibold text-ink-1000">{condition}</dd>
              </div>
            )}
            {soldOn && (
              <div className="flex gap-1">
                <dt>Sold</dt>
                <dd className="font-semibold text-ink-1000">{day(soldOn)}</dd>
              </div>
            )}
            {recycler.name && (
              <div className="flex min-w-0 gap-1">
                <dt>To</dt>
                <dd className="truncate font-semibold text-ink-1000">{recycler.name}</dd>
              </div>
            )}
          </dl>
        </div>
      </div>
    </article>
  );
}
