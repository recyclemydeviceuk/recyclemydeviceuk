import { BadgeCheck, Loader2, MessageSquare, ShieldCheck } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import Breadcrumbs from '../components/Breadcrumbs';
import Footer from '../components/Footer';
import Header from '../components/Header';
import ReviewCard from '../components/ReviewCard';
import Stars from '../components/Stars';
import Seo, { Crumb } from '../seo/Seo';
import { useBuiltPageData } from '../seo/pageData';
import { useLivePrices } from '../services/livePrices';
import { countLabel, getReviews, ReviewsPage, scoreWord } from '../services/reviews';

const CRUMBS: Crumb[] = [
  { name: 'Home', path: '/' },
  { name: 'Reviews', path: '/reviews' },
];

const HOW_IT_WORKS = [
  {
    icon: BadgeCheck,
    title: 'Only real sales',
    text: 'You can write a review once your order is complete and you’ve been paid. We match it to your order number and email.',
  },
  {
    icon: ShieldCheck,
    title: 'Checked by us',
    text: 'Our team reads each review before it goes on the site. Recyclers can reply, but they can’t remove one.',
  },
  {
    icon: MessageSquare,
    title: 'One fair score',
    text: 'A recycler’s Recycle Score is the average of all its published reviews, out of 5. It’s shown next to every price.',
  },
];

const PER_PAGE = 12;

export default function Reviews() {
  const built = useBuiltPageData('/reviews')?.reviews;
  const [data, setData] = useState<ReviewsPage | null>(
    built ? { ...built, total: built.score.count, pages: Math.ceil(built.score.count / PER_PAGE) } : null,
  );
  const [recyclerId, setRecyclerId] = useState('');
  const [rating, setRating] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(!built);
  const [failed, setFailed] = useState(false);
  const request = useRef(0);

  useEffect(() => {
    const id = ++request.current;
    setLoading(true);
    setFailed(false);
    getReviews({ page, limit: PER_PAGE, ...(recyclerId && { recyclerId }), ...(rating && { rating }) })
      .then((fresh) => {
        if (id !== request.current) return;
        setData((before) => (page > 1 && before ? { ...fresh, reviews: [...before.reviews, ...fresh.reviews] } : fresh));
      })
      .catch(() => id === request.current && setFailed(true))
      .finally(() => id === request.current && setLoading(false));
  }, [recyclerId, rating, page]);

  // Every recycler that buys phones here, with its own score
  const prices = useLivePrices();
  const recyclers = [...new Map(Object.values(prices).flat().map((recycler) => [recycler.id, recycler])).values()];

  const filter = (change: () => void) => {
    setPage(1);
    change();
  };

  const average = data?.score.average ?? null;
  const chosen = recyclers.find(({ id }) => id === recyclerId);

  return (
    <div className="min-h-screen bg-white">
      <Seo
        title="Customer Reviews | Recycle My Device"
        description="Read reviews from people who sold their phone through Recycle My Device. Each one is matched to a real order and checked by our team."
        path="/reviews"
        crumbs={CRUMBS}
      />
      <Header />

      <main>
        <section className="site-container pt-6">
          <div className="rounded-4xl bg-brand-100 px-6 py-12 sm:px-12 sm:py-16">
            <Breadcrumbs crumbs={CRUMBS} />
            <h1 className="mt-4 text-3xl font-bold tracking-tight text-ink-1000 sm:text-4xl lg:text-5xl">Customer reviews</h1>
            <p className="mt-4 max-w-2xl text-base leading-relaxed text-ink-600 sm:text-lg">
              Reviews from people who sold their phone here. Each one is matched to a real order.
            </p>
            <Link to="/review" className="btn-accent mt-7">
              Leave a review
            </Link>
          </div>
        </section>

        <section className="site-container pt-12 sm:pt-16" aria-label="Reviews">
          {average !== null && data && (
            <div className="card mb-8 grid gap-8 p-6 sm:p-8 md:grid-cols-[auto,1fr] md:items-center md:gap-12">
              <div className="text-center md:text-left">
                <p className="text-sm font-semibold text-ink-600">{chosen ? `${chosen.name} Recycle Score` : 'Overall score'}</p>
                <p className="mt-1 text-6xl font-bold tracking-tight text-ink-1000">{average.toFixed(1)}</p>
                <Stars rating={average} size="h-6 w-6" className="mt-2" />
                <p className="mt-2 text-sm text-ink-600">
                  {scoreWord({ average })}, from {countLabel(data.score.count)}
                </p>
              </div>
              <ul className="space-y-1">
                {data.score.stars.map(({ rating: stars, count }) => (
                  <li key={stars}>
                    <button
                      type="button"
                      onClick={() => filter(() => setRating(rating === stars ? 0 : stars))}
                      aria-pressed={rating === stars}
                      className={`flex w-full items-center gap-3 rounded-xl px-3 py-2 text-sm transition-colors hover:bg-ink-100 ${
                        rating === stars ? 'bg-brand-50 font-semibold' : ''
                      }`}
                    >
                      <span className="w-14 whitespace-nowrap text-left text-ink-1000">
                        {stars} {stars === 1 ? 'star' : 'stars'}
                      </span>
                      <span className="h-2.5 flex-1 overflow-hidden rounded-full bg-ink-100">
                        <span className="block h-full rounded-full bg-brand" style={{ width: `${(count / data.score.count) * 100}%` }} />
                      </span>
                      <span className="w-10 text-right tabular-nums text-ink-600">{count}</span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {(average !== null || recyclerId) && recyclers.length > 1 && (
            <div role="group" aria-label="Show reviews for" className="mb-8 flex flex-wrap gap-2">
              {[{ id: '', name: 'All recyclers' }, ...recyclers].map((recycler) => (
                <button
                  key={recycler.id}
                  type="button"
                  onClick={() => filter(() => setRecyclerId(recycler.id))}
                  aria-pressed={recyclerId === recycler.id}
                  className={`pill ${recyclerId === recycler.id ? 'pill-on' : 'pill-off'}`}
                >
                  {recycler.name}
                </button>
              ))}
            </div>
          )}

          {data && data.reviews.length > 0 ? (
            <>
              <div className={`grid gap-4 sm:grid-cols-2 lg:grid-cols-3 ${loading && page === 1 ? 'opacity-60' : ''}`}>
                {data.reviews.map((review) => (
                  <ReviewCard key={review.id} review={review} />
                ))}
              </div>
              {page < data.pages && (
                <div className="mt-8 text-center">
                  <button type="button" onClick={() => setPage(page + 1)} disabled={loading} className="btn-outline px-8">
                    {loading && <Loader2 aria-hidden="true" className="h-4 w-4 animate-spin" />}
                    Show more reviews
                  </button>
                </div>
              )}
            </>
          ) : loading && !data ? (
            <div className="flex justify-center py-16">
              <Loader2 className="h-8 w-8 animate-spin text-ink-1000" aria-label="Loading reviews" />
            </div>
          ) : (
            <div className="rounded-3xl bg-ink-100 px-6 py-14 text-center">
              <p className="text-lg font-bold text-ink-1000">
                {failed ? 'We couldn’t load the reviews' : recyclerId || rating ? 'No reviews match that yet' : 'No reviews yet'}
              </p>
              <p className="mx-auto mt-2 max-w-md text-ink-600">
                {failed
                  ? 'Please refresh the page to try again.'
                  : recyclerId || rating
                    ? 'Try another recycler or star rating.'
                    : 'We only publish reviews from completed sales. Sold your phone with us? Yours could be the first.'}
              </p>
              {Boolean(recyclerId || rating) && !failed && (
                <button
                  type="button"
                  onClick={() =>
                    filter(() => {
                      setRecyclerId('');
                      setRating(0);
                    })
                  }
                  className="btn-outline mt-6"
                >
                  Show all reviews
                </button>
              )}
            </div>
          )}
        </section>

        <section className="site-container pt-14 sm:pt-20" aria-labelledby="how-reviews-work">
          <h2 id="how-reviews-work" className="section-title">
            How our reviews work
          </h2>
          <div className="mt-8 grid gap-4 md:grid-cols-3">
            {HOW_IT_WORKS.map(({ icon: Icon, title, text }) => (
              <div key={title} className="rounded-2xl bg-ink-100 p-6">
                <span className="flex h-11 w-11 items-center justify-center rounded-full bg-white text-brand-700">
                  <Icon aria-hidden="true" className="h-5 w-5" />
                </span>
                <h3 className="mt-4 font-bold text-ink-1000">{title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-ink-600">{text}</p>
              </div>
            ))}
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
