import { Loader2, MessageSquare, Star } from 'lucide-react';
import { useMemo, useState } from 'react';
import Pagination from '../../components/Pagination';
import CsvButton from '../../components/panel/CsvButton';
import Loading from '../../components/panel/Loading';
import Modal from '../../components/panel/Modal';
import { useNotice } from '../../components/panel/Notice';
import PanelPage from '../../components/panel/PanelPage';
import SearchBox from '../../components/panel/SearchBox';
import Stars from '../../components/Stars';
import { useLoad } from '../../hooks/useLoad';
import { usePages } from '../../hooks/usePages';
import { recyclerAPI } from '../../services/api';
import { ApiResult } from '../../services/apiTypes';
import { errorText, shortDate } from '../../utils/format';

const PAGE_SIZE = 10;

interface Review {
  _id: string;
  customerName?: string;
  rating: number;
  comment: string;
  recyclerResponse?: string;
  respondedAt?: string;
  createdAt: string;
  orderId?: { orderNumber: string; deviceName?: string; customerName?: string; storage?: string } | null;
}

interface Score {
  averageRating: number;
  totalReviews: number;
  recentReviews: number;
  ratingDistribution: { _id: number; count: number }[];
}

/** The server can't search reviews, so they are all loaded and searched here. */
const loadReviews = async () => {
  const [reviews, score] = (await Promise.all([recyclerAPI.reviews.getAll({ limit: 2000 }), recyclerAPI.reviews.getStats()])) as [
    ApiResult<Review[]>,
    ApiResult<Score>,
  ];
  return { data: { reviews: reviews.data || [], score: score.data } };
};

const nameOf = (review: Review) => review.customerName || review.orderId?.customerName || 'Customer';
const phoneOf = (review: Review) => [review.orderId?.deviceName, review.orderId?.storage].filter(Boolean).join(', ');

export default function RecyclerReviews() {
  const notify = useNotice();
  const { data, error, reload } = useLoad<{ reviews: Review[]; score: Score }>(loadReviews);
  const [search, setSearch] = useState('');
  const [rating, setRating] = useState('all');
  const [replying, setReplying] = useState<Review | null>(null);
  const [reply, setReply] = useState('');
  const [saving, setSaving] = useState(false);

  const reviews = useMemo(() => {
    const text = search.trim().toLowerCase();
    return (data?.reviews || []).filter(
      (review) =>
        (rating === 'all' || Math.round(review.rating) === Number(rating)) &&
        [nameOf(review), review.comment, review.orderId?.orderNumber, phoneOf(review)].some((value) => value?.toLowerCase().includes(text)),
    );
  }, [data, search, rating]);
  const { rows, page, pages, setPage } = usePages(reviews, PAGE_SIZE, `${rating} ${search}`);

  const sendReply = async () => {
    setSaving(true);
    try {
      await recyclerAPI.reviews.respond(replying!._id, reply.trim());
      await reload();
      setReplying(null);
      notify('Your reply is now shown under the review');
    } catch (failure) {
      notify(errorText(failure, 'We couldn’t save your reply. Please try again.'), 'error');
    } finally {
      setSaving(false);
    }
  };

  if (!data || error) {
    return (
      <PanelPage title="Reviews">
        <Loading error={error} onRetry={reload} />
      </PanelPage>
    );
  }

  const { score } = data;
  const countOf = (stars: number) => score.ratingDistribution.find(({ _id }) => _id === stars)?.count || 0;

  return (
    <>
      <PanelPage
        title="Reviews"
        subtitle="What customers said after selling you a phone"
        actions={
          <CsvButton
            name="reviews"
            columns={[
              ['Date', (review: Review) => shortDate(review.createdAt)],
              ['Customer', nameOf],
              ['Rating out of 5', (review) => review.rating],
              ['Review', (review) => review.comment],
              ['Order number', (review) => review.orderId?.orderNumber],
              ['Phone', phoneOf],
              ['Your reply', (review) => review.recyclerResponse],
            ]}
            load={() => reviews}
          />
        }
      >
        <div className="grid gap-4 lg:grid-cols-2">
          <section className="card p-5">
            <h2 className="text-sm font-medium text-ink-600">Your Recycle Score</h2>
            {score.totalReviews > 0 ? (
              <>
                <div className="mt-2 flex flex-wrap items-center gap-3">
                  <p className="text-4xl font-bold text-ink-1000">{score.averageRating.toFixed(1)}</p>
                  <Stars rating={score.averageRating} size="h-6 w-6" />
                </div>
                <p className="mt-1 text-xs text-ink-500">
                  From {score.totalReviews} {score.totalReviews === 1 ? 'review' : 'reviews'}, {score.recentReviews} in the last 30 days
                </p>
                <ul className="mt-4 space-y-1.5">
                  {[5, 4, 3, 2, 1].map((stars) => (
                    <li key={stars} className="flex items-center gap-3 text-sm text-ink-700">
                      <span className="flex w-8 items-center gap-1 tabular-nums">
                        {stars} <Star aria-label="stars" className="h-3.5 w-3.5 fill-brand text-brand" />
                      </span>
                      <span className="h-2 flex-1 overflow-hidden rounded-full bg-ink-100">
                        <span className="block h-full rounded-full bg-brand" style={{ width: `${(countOf(stars) / score.totalReviews) * 100}%` }} />
                      </span>
                      <span className="w-8 text-right tabular-nums">{countOf(stars)}</span>
                    </li>
                  ))}
                </ul>
              </>
            ) : (
              <p className="mt-2 text-lg font-semibold text-ink-1000">No score yet</p>
            )}
          </section>
          <section className="card-muted p-5 text-sm leading-relaxed text-ink-700">
            <h2 className="font-semibold text-ink-1000">How reviews work</h2>
            <ul className="mt-2 list-disc space-y-1.5 pl-5">
              <li>When you complete an order, we email the customer and ask for a review.</li>
              <li>Recycle My Device checks and approves every review. Recyclers can’t approve or remove them.</li>
              <li>Your Recycle Score is the average of your approved reviews, out of 5. It’s shown next to your prices.</li>
              <li>You can reply to a review. Your reply is shown under it on the site.</li>
            </ul>
          </section>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
          <SearchBox value={search} onChange={setSearch} placeholder="Search by customer, order number, phone or words" />
          <select aria-label="Rating" value={rating} onChange={(event) => setRating(event.target.value)} className="panel-input">
            <option value="all">All ratings</option>
            {[5, 4, 3, 2, 1].map((stars) => (
              <option key={stars} value={stars}>
                {stars} {stars === 1 ? 'star' : 'stars'}
              </option>
            ))}
          </select>
        </div>

        {rows.length > 0 ? (
          <ul className="space-y-3">
            {rows.map((review) => (
              <li key={review._id} className="card p-5">
                <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-1">
                  <div>
                    <Stars rating={review.rating} />
                    <p className="mt-1 font-semibold text-ink-1000">{nameOf(review)}</p>
                  </div>
                  <p className="text-xs text-ink-500">{shortDate(review.createdAt)}</p>
                </div>
                <p className="mt-2 whitespace-pre-line break-words text-sm leading-relaxed text-ink-700">{review.comment}</p>
                {review.recyclerResponse && (
                  <div className="card-muted mt-3 p-4 text-sm text-ink-700">
                    <p className="font-semibold text-ink-1000">
                      Your reply {review.respondedAt && <span className="font-normal text-ink-500">{shortDate(review.respondedAt)}</span>}
                    </p>
                    <p className="mt-1 whitespace-pre-line break-words">{review.recyclerResponse}</p>
                  </div>
                )}
                <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                  <p className="text-xs text-ink-500">{[review.orderId && `Order ${review.orderId.orderNumber}`, phoneOf(review)].filter(Boolean).join(' · ')}</p>
                  <button
                    type="button"
                    onClick={() => {
                      setReplying(review);
                      setReply(review.recyclerResponse || '');
                    }}
                    className="panel-btn panel-btn-outline"
                  >
                    <MessageSquare aria-hidden="true" className="h-4 w-4" />
                    {review.recyclerResponse ? 'Change reply' : 'Reply'}
                  </button>
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <p className="card px-6 py-14 text-center text-ink-600">{data.reviews.length > 0 ? 'No reviews match your search' : 'No approved reviews yet'}</p>
        )}
        <Pagination currentPage={page} totalPages={pages} totalItems={reviews.length} itemsPerPage={PAGE_SIZE} onPageChange={setPage} />
      </PanelPage>
      {replying && (
        <Modal
          title={`Reply to ${nameOf(replying)}`}
          onClose={() => setReplying(null)}
          footer={
            <>
              <button type="button" onClick={() => setReplying(null)} className="panel-btn panel-btn-outline">
                Cancel
              </button>
              <button type="button" onClick={sendReply} disabled={saving || !reply.trim()} className="panel-btn panel-btn-primary">
                {saving && <Loader2 aria-hidden="true" className="h-4 w-4 animate-spin" />}
                Save reply
              </button>
            </>
          }
        >
          <Stars rating={replying.rating} />
          <p className="mt-2 whitespace-pre-line break-words text-sm leading-relaxed text-ink-700">{replying.comment}</p>
          <label className="mt-4 block">
            <span className="field-label">Your reply</span>
            <textarea value={reply} onChange={(event) => setReply(event.target.value)} rows={5} className="panel-input w-full" />
            <span className="mt-1.5 block text-xs text-ink-500">Everyone can read this on the site.</span>
          </label>
        </Modal>
      )}
    </>
  );
}
