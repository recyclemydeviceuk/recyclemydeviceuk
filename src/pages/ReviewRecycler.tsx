import { CheckCircle2, Loader2, Star } from 'lucide-react';
import { FormEvent, useCallback, useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import Footer from '../components/Footer';
import Header from '../components/Header';
import Stars from '../components/Stars';
import Seo from '../seo/Seo';
import { customerAPI } from '../services/api';
import { ApiResult } from '../services/apiTypes';

interface ReviewableOrder {
  orderNumber: string;
  device: string;
  storage: string;
  recycler: string;
}

const STAR_WORDS = ['', 'Poor', 'Fair', 'Good', 'Very good', 'Excellent'];
const MAX_LENGTH = 1000;

const errorText = (error: unknown) =>
  (error as { message?: string })?.message || 'Something went wrong. Please try again.';

/** Two steps: prove the order is yours, then rate the recycler. An admin approves the review before it shows. */
export default function ReviewRecycler() {
  const [params] = useSearchParams();
  const [orderNumber, setOrderNumber] = useState(params.get('order') || '');
  const [email, setEmail] = useState(params.get('email') || '');
  const [order, setOrder] = useState<ReviewableOrder | null>(null);
  const [rating, setRating] = useState(0);
  const [hovered, setHovered] = useState(0);
  const [comment, setComment] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [sent, setSent] = useState(false);

  const findOrder = useCallback(async (number: string, address: string) => {
    setBusy(true);
    setError('');
    try {
      const response = (await customerAPI.reviews.checkEligibility(number.trim(), address.trim())) as unknown as ApiResult<ReviewableOrder>;
      if (!response.data) throw new Error(response.message);
      setOrder(response.data);
    } catch (failure) {
      setError(errorText(failure));
    } finally {
      setBusy(false);
    }
  }, []);

  // Older review emails link here with both details
  useEffect(() => {
    const number = params.get('order');
    const address = params.get('email');
    if (number && address) findOrder(number, address);
  }, [params, findOrder]);

  const submitOrder = (event: FormEvent) => {
    event.preventDefault();
    findOrder(orderNumber, email);
  };

  const submitReview = async (event: FormEvent) => {
    event.preventDefault();
    if (!order) return;
    if (!rating) return setError('Choose between 1 and 5 stars');
    setBusy(true);
    setError('');
    try {
      await customerAPI.reviews.submit({ orderNumber: order.orderNumber, email: email.trim(), rating, comment: comment.trim() });
      setSent(true);
      window.scrollTo(0, 0);
    } catch (failure) {
      setError(errorText(failure));
    } finally {
      setBusy(false);
    }
  };

  const shown = hovered || rating;

  return (
    <div className="min-h-screen bg-white">
      <Seo
        title="Leave a Review | Recycle My Device"
        description="Sold your phone through Recycle My Device? Tell other sellers how it went."
        path="/review"
        noindex
      />
      <Header />

      <main className="mx-auto w-full max-w-2xl px-4 pt-10 sm:px-6 sm:pt-16">
        {sent ? (
          <div className="card rounded-3xl p-8 text-center sm:p-12">
            <CheckCircle2 aria-hidden="true" className="mx-auto h-14 w-14 text-brand" />
            <h1 className="mt-5 text-3xl font-bold tracking-tight text-ink-1000 sm:text-4xl">Thank you</h1>
            <Stars rating={rating} size="h-7 w-7" className="mt-4" />
            <p className="mx-auto mt-4 max-w-md text-ink-600">
              We’ve got your review of {order?.recycler}. Our team will check it, then it’ll appear on our reviews page.
            </p>
            <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
              <Link to="/reviews" className="btn-accent">
                Read reviews
              </Link>
              <Link to="/sell-your-phone" className="btn-outline">
                Sell another phone
              </Link>
            </div>
          </div>
        ) : !order ? (
          <>
            <h1 className="text-3xl font-bold tracking-tight text-ink-1000 sm:text-4xl">Leave a review</h1>
            <p className="mt-3 text-ink-600 sm:text-lg">
              Enter your order number and the email you used, so we know the review is from a real sale.
            </p>
            <form onSubmit={submitOrder} className="card mt-8 space-y-5 rounded-3xl p-5 sm:p-8">
              <div>
                <label htmlFor="review-order" className="field-label">
                  Order number
                </label>
                <input
                  id="review-order"
                  value={orderNumber}
                  onChange={(event) => setOrderNumber(event.target.value)}
                  required
                  maxLength={12}
                  autoComplete="off"
                  spellCheck={false}
                  className="field font-mono uppercase"
                />
              </div>
              <div>
                <label htmlFor="review-email" className="field-label">
                  Email address
                </label>
                <input
                  id="review-email"
                  type="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  required
                  autoComplete="email"
                  className="field"
                />
              </div>
              {error && (
                <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
                  {error}
                </p>
              )}
              <button type="submit" disabled={busy} className="btn-accent w-full py-3.5">
                {busy && <Loader2 aria-hidden="true" className="h-4 w-4 animate-spin" />}
                Continue
              </button>
            </form>
          </>
        ) : (
          <>
            <h1 className="text-3xl font-bold tracking-tight text-ink-1000 sm:text-4xl">How was {order.recycler}?</h1>
            <p className="mt-3 text-ink-600 sm:text-lg">
              You sold your {[order.device, order.storage].filter(Boolean).join(' ')} to them. Order{' '}
              <span className="font-mono">{order.orderNumber}</span>.
            </p>
            <form onSubmit={submitReview} className="card mt-8 rounded-3xl p-5 sm:p-8">
              <div role="group" aria-label="Star rating" className="text-center" onMouseLeave={() => setHovered(0)}>
                <div className="flex justify-center gap-1 sm:gap-2">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      aria-label={`${star} ${star === 1 ? 'star' : 'stars'}`}
                      aria-pressed={rating === star}
                      onClick={() => setRating(star)}
                      onMouseEnter={() => setHovered(star)}
                      className="flex h-12 w-12 items-center justify-center rounded-full focus:outline-none focus-visible:ring-4 focus-visible:ring-brand-200 sm:h-14 sm:w-14"
                    >
                      <Star
                        aria-hidden="true"
                        className={`h-9 w-9 transition-colors sm:h-11 sm:w-11 ${
                          star <= shown ? 'fill-brand text-brand' : 'fill-ink-100 text-ink-300'
                        }`}
                      />
                    </button>
                  ))}
                </div>
                <p className="mt-2 h-6 font-semibold text-ink-1000">{STAR_WORDS[shown] || 'Choose a rating'}</p>
              </div>

              <div className="mt-6">
                <label htmlFor="review-text" className="field-label">
                  Your review <span className="font-normal text-ink-500">(optional)</span>
                </label>
                <textarea
                  id="review-text"
                  value={comment}
                  onChange={(event) => setComment(event.target.value)}
                  rows={6}
                  maxLength={MAX_LENGTH}
                  placeholder="Was the price what you expected? How quickly were you paid?"
                  className="field resize-y"
                />
                <p className="mt-1.5 text-right text-xs tabular-nums text-ink-500">
                  {comment.length} / {MAX_LENGTH.toLocaleString('en-GB')}
                </p>
              </div>

              {error && (
                <p role="alert" className="mt-3 rounded-xl bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
                  {error}
                </p>
              )}
              <button type="submit" disabled={busy} className="btn-accent mt-5 w-full py-3.5">
                {busy && <Loader2 aria-hidden="true" className="h-4 w-4 animate-spin" />}
                Send review
              </button>
              <p className="mt-4 text-center text-sm text-ink-500">
                We’ll show your first name and initial, the phone you sold, its condition and the date.
              </p>
            </form>
          </>
        )}
      </main>

      <Footer />
    </div>
  );
}
