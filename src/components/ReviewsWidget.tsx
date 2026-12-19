import { BadgeCheck, MessageSquare, ShieldCheck } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { countLabel, getReviews, ReviewsData, scoreWord } from '../services/reviews';
import ReviewCard from './ReviewCard';
import Stars from './Stars';

// Shared by every widget in one visit, so moving between phones doesn't ask again
let latest: Promise<ReviewsData> | null = null;
const getLatest = () => {
  latest ??= getReviews({ limit: 3 }).catch((error) => {
    latest = null;
    throw error;
  });
  return latest;
};

const PROMISES = [
  { icon: BadgeCheck, text: 'Only people who have sold a phone here can write one' },
  { icon: ShieldCheck, text: 'Our team checks every review, not the recycler' },
  { icon: MessageSquare, text: 'Good and bad reviews both count towards the score' },
];

interface ReviewsWidgetProps {
  /** Reviews built into the page. */
  built?: ReviewsData;
  /** Shows nothing at all until there are reviews. */
  hideWhenEmpty?: boolean;
  className?: string;
}

/** Before there are any reviews: how they work, and a way to leave one. */
export function ReviewsInvite() {
  return (
    <div className="card grid items-center gap-8 p-6 sm:p-10 lg:grid-cols-2 lg:gap-12">
      <div>
        <h2 id="reviews-heading" className="section-title">
          Reviews from real sales only
        </h2>
        <p className="mt-3 max-w-md text-ink-600">
          Each recycler’s Recycle Score comes from customers who sold their phone to them through us.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link to="/review" className="btn-accent">
            Leave a review
          </Link>
          <Link to="/reviews" className="btn-outline">
            How reviews work
          </Link>
        </div>
      </div>
      <ul className="space-y-3">
        {PROMISES.map(({ icon: Icon, text }) => (
          <li key={text} className="flex items-center gap-3 rounded-2xl bg-ink-100 p-4 text-sm font-medium text-ink-1000">
            <Icon aria-hidden="true" className="h-5 w-5 flex-shrink-0 text-brand-700" />
            {text}
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Our own reviews: the overall score and the three newest. */
export default function ReviewsWidget({ built, hideWhenEmpty, className = '' }: ReviewsWidgetProps) {
  const [data, setData] = useState<ReviewsData | null>(built || null);

  useEffect(() => {
    let cancelled = false;
    getLatest()
      .then((fresh) => !cancelled && setData(fresh))
      .catch(() => undefined); // whatever the page was built with stays
    return () => {
      cancelled = true;
    };
  }, []);

  const average = data?.score.average ?? null;
  if (average === null && hideWhenEmpty) return null;

  if (!data || average === null) {
    return (
      <section className={className} aria-labelledby="reviews-heading">
        <ReviewsInvite />
      </section>
    );
  }

  return (
    <section className={className} aria-labelledby="reviews-heading">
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
        <Link to="/reviews" className="link-underline whitespace-nowrap text-sm">
          See all reviews
        </Link>
      </div>
      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {data.reviews.slice(0, 3).map((review) => (
          <ReviewCard key={review.id} review={review} />
        ))}
      </div>
    </section>
  );
}
