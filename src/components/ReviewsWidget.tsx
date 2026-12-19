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

interface ReviewsWidgetProps {
  /** Reviews built into the page. */
  built?: ReviewsData;
  className?: string;
}

/** Our own reviews: the overall score and the three newest. Shows nothing until there are reviews. */
export default function ReviewsWidget({ built, className = '' }: ReviewsWidgetProps) {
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
  if (!data || average === null) return null;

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
        <Link to="/#reviews" className="link-underline whitespace-nowrap text-sm">
          See more reviews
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
