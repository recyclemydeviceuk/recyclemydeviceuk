import { ArrowLeft, ArrowRight, MailCheck, PackageCheck, ShieldCheck } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { deviceImage, onDeviceImageError } from '../data/deviceImages';
import { countLabel, getReviews, ReviewsData, scoreWord } from '../services/reviews';
import ReviewCard from './ReviewCard';
import Stars from './Stars';

// How many of the newest reviews the home page shows. It is the only place reviews are listed.
const SHOWN = 24;
// The row of phone tiles only shows once there are enough to fill it
const TILES_FROM = 4;

// Runs to the screen edge on phones, and keeps the cards lined up with the page when scrolled
const EDGE = '-mx-4 px-4 scroll-px-4 sm:-mx-6 sm:px-6 sm:scroll-px-6 lg:-mx-8 lg:px-8 lg:scroll-px-8';
const NO_BAR = '[scrollbar-width:none] [&::-webkit-scrollbar]:hidden';

// How a review gets here, shown until the first one is approved
const HOW = [
  { icon: PackageCheck, title: 'Sell your phone', text: 'Choose a recycler, post your phone for free and get paid.' },
  { icon: MailCheck, title: 'Rate your recycler', text: 'Once your order is complete, we email you a link to give it 1 to 5 stars.' },
  { icon: ShieldCheck, title: 'We check it, then it shows here', text: 'Our team reads every review. Good and bad ones both count.' },
];

const motion = (): ScrollBehavior => (window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth');

/** The home page reviews: the score, a row of the phones people sold with their stars, and the newest reviews to scroll through. */
export default function HomeReviews({ built }: { built?: ReviewsData }) {
  const [data, setData] = useState<ReviewsData | null>(built || null);
  const [edges, setEdges] = useState({ start: true, end: true });
  const [picked, setPicked] = useState<string | null>(null);
  const track = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let cancelled = false;
    getReviews({ limit: SHOWN })
      .then((fresh) => !cancelled && setData(fresh))
      .catch(() => undefined); // whatever the page was built with stays
    return () => {
      cancelled = true;
    };
  }, []);

  // Whether the arrows have anywhere to go
  const measure = useCallback(() => {
    const row = track.current;
    if (!row) return;
    setEdges({ start: row.scrollLeft < 8, end: row.scrollLeft + row.clientWidth > row.scrollWidth - 8 });
  }, []);

  useEffect(() => {
    measure();
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, [data, measure]);

  useEffect(() => {
    if (!picked) return;
    const timer = window.setTimeout(() => setPicked(null), 1800);
    return () => window.clearTimeout(timer);
  }, [picked]);

  const average = data?.score.average ?? null;
  const reviews = data?.reviews.slice(0, SHOWN) || [];

  if (!data || average === null || !reviews.length) {
    return (
      <section id="reviews" className="site-container scroll-mt-24 py-14 sm:py-20" aria-labelledby="reviews-heading">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 id="reviews-heading" className="section-title">
              What sellers say
            </h2>
            <p className="mt-3 max-w-xl text-ink-600">
              Reviews come only from people who sold a phone here, matched to their order. We’re new, so the first ones will appear here
              soon.
            </p>
          </div>
          <Link to="/review" className="btn-accent self-start sm:self-auto">
            Leave a review
          </Link>
        </div>

        <ol className="mt-8 grid gap-4 md:grid-cols-3">
          {HOW.map(({ icon: Icon, title, text }, index) => (
            <li key={title} className="flex flex-col rounded-3xl border border-ink-200 bg-white p-5 sm:p-6">
              <span className="flex items-center justify-between">
                <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-50 text-brand-700">
                  <Icon aria-hidden="true" className="h-6 w-6" />
                </span>
                <span aria-hidden="true" className="text-sm font-bold text-ink-400">
                  {index + 1}/3
                </span>
              </span>
              <h3 className="mt-5 text-lg font-bold text-ink-1000">{title}</h3>
              <p className="mt-1.5 leading-relaxed text-ink-600">{text}</p>
            </li>
          ))}
        </ol>
      </section>
    );
  }

  const step = (direction: 1 | -1) => {
    const row = track.current;
    const card = row?.firstElementChild as HTMLElement | null;
    if (row && card) row.scrollBy({ left: direction * (card.offsetWidth + 16), behavior: motion() });
  };

  const show = (index: number, id: string) => {
    const card = track.current?.children[index] as HTMLElement | undefined;
    card?.scrollIntoView({ behavior: motion(), block: 'nearest', inline: 'start' });
    setPicked(id);
  };

  const tiles = reviews.filter((review) => review.phoneImage);
  const arrow =
    'flex h-11 w-11 items-center justify-center rounded-full border border-ink-200 bg-white text-ink-1000 transition-colors hover:border-brand hover:text-brand-700 focus:outline-none focus-visible:ring-4 focus-visible:ring-brand-200 disabled:pointer-events-none disabled:opacity-35';

  return (
    <section id="reviews" className="site-container scroll-mt-24 py-14 sm:py-20" aria-labelledby="reviews-heading">
      <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 id="reviews-heading" className="section-title">
            What sellers say
          </h2>
          <p className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-2 text-ink-600">
            <span className="font-bold text-ink-1000">{scoreWord({ average })}</span>
            <Stars rating={average} size="h-5 w-5" />
            <span>
              <span className="font-bold text-ink-1000">{average.toFixed(1)}</span> out of 5, from {countLabel(data.score.count)}
            </span>
          </p>
        </div>
        {!(edges.start && edges.end) && (
          <div className="hidden gap-2 sm:flex">
            <button type="button" onClick={() => step(-1)} disabled={edges.start} aria-label="Earlier reviews" className={arrow}>
              <ArrowLeft aria-hidden="true" className="h-5 w-5" />
            </button>
            <button type="button" onClick={() => step(1)} disabled={edges.end} aria-label="More reviews" className={arrow}>
              <ArrowRight aria-hidden="true" className="h-5 w-5" />
            </button>
          </div>
        )}
      </div>

      {tiles.length >= TILES_FROM && (
        <ul className={`mt-8 flex gap-3 overflow-x-auto pb-1 ${EDGE} ${NO_BAR}`}>
          {reviews.map((review, index) =>
            review.phoneImage ? (
              <li key={review.id} className="flex-none">
                <button
                  type="button"
                  onClick={() => show(index, review.id)}
                  className="group relative block h-36 w-36 overflow-hidden rounded-3xl bg-brand focus:outline-none focus-visible:ring-4 focus-visible:ring-brand-200 sm:h-44 sm:w-48"
                >
                  <span className="sr-only">
                    {review.name} gave {review.rating} out of 5 for selling their {review.phone}. Show their review.
                  </span>
                  <img
                    src={deviceImage(review.phoneImage)}
                    alt=""
                    loading="lazy"
                    onError={onDeviceImageError}
                    className="absolute bottom-0 left-1/2 h-[82%] w-auto max-w-none -translate-x-1/2 translate-y-[14%] object-contain drop-shadow-xl transition-transform duration-500 ease-out group-hover:translate-y-[6%] motion-reduce:transition-none"
                  />
                  <span
                    aria-hidden="true"
                    className="absolute left-2.5 top-2.5 inline-flex items-center gap-1.5 rounded-full bg-white px-2.5 py-1 text-xs font-bold text-ink-1000 shadow-soft"
                  >
                    <Stars rating={review.rating} size="h-3 w-3" />
                    {review.rating}/5
                  </span>
                </button>
              </li>
            ) : null,
          )}
        </ul>
      )}

      <div ref={track} onScroll={measure} className={`relative mt-6 flex snap-x snap-mandatory gap-4 overflow-x-auto pb-2 pt-1 ${EDGE} ${NO_BAR}`}>
        {reviews.map((review) => (
          <div key={review.id} className="w-[85%] flex-none snap-start sm:w-[22rem]">
            <ReviewCard
              review={review}
              className={picked === review.id ? 'border-brand ring-2 ring-brand' : ''}
            />
          </div>
        ))}
      </div>

      <div className="mt-6">
        <Link to="/review" className="btn-outline">
          Sold a phone with us? Leave a review
        </Link>
      </div>
    </section>
  );
}
