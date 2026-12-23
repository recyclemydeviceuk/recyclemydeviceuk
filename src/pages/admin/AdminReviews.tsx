import { Check, Trash2, X } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import Badge, { Tone } from '../../components/panel/Badge';
import CsvButton from '../../components/panel/CsvButton';
import Loading from '../../components/panel/Loading';
import DataTable, { Column } from '../../components/panel/DataTable';
import { ConfirmModal } from '../../components/panel/Modal';
import { useNotice } from '../../components/panel/Notice';
import PanelPage from '../../components/panel/PanelPage';
import { OutsideRatingModal, ScoredRecycler, ScoreText } from '../../components/panel/RecyclerScores';
import SearchBox from '../../components/panel/SearchBox';
import StatCard from '../../components/panel/StatCard';
import Tabs from '../../components/panel/Tabs';
import Pagination from '../../components/Pagination';
import Stars from '../../components/Stars';
import { useLoad } from '../../hooks/useLoad';
import { usePagedList } from '../../hooks/usePagedList';
import { adminAPI } from '../../services/api';
import { CsvColumn } from '../../utils/csv';
import { errorText, money, shortDate, titleCase } from '../../utils/format';

interface Review {
  _id: string;
  orderId?: {
    _id: string;
    orderNumber: string;
    deviceName?: string;
    deviceCondition?: string;
    storage?: string;
    amount?: number;
  } | null;
  recyclerId?: { companyName: string } | null;
  customerName: string;
  customerEmail: string;
  rating: number;
  comment?: string;
  recyclerResponse?: string;
  status: 'pending' | 'approved' | 'rejected';
  createdAt: string;
}

interface Stats {
  totalReviews: number;
  approvedReviews: number;
  pendingReviews: number;
  rejectedReviews: number;
  averageRating: number;
}

const TONE: Record<Review['status'], Tone> = { pending: 'outline', approved: 'green', rejected: 'red' };
const LABEL: Record<Review['status'], string> = { pending: 'Waiting for you', approved: 'On the website', rejected: 'Rejected' };

const CSV: CsvColumn<Review>[] = [
  ['Date', (review) => shortDate(review.createdAt)],
  ['Customer', (review) => review.customerName],
  ['Email', (review) => review.customerEmail],
  ['Order number', (review) => review.orderId?.orderNumber],
  ['Phone', (review) => review.orderId?.deviceName],
  ['Storage', (review) => review.orderId?.storage],
  ['Condition', (review) => titleCase(review.orderId?.deviceCondition)],
  ['Recycler', (review) => review.recyclerId?.companyName],
  ['Stars', (review) => review.rating],
  ['Review', (review) => review.comment],
  ['Reply from the recycler', (review) => review.recyclerResponse],
  ['Status', (review) => LABEL[review.status]],
];

/** What customers see in the Rating column next to each recycler's prices. */
function Scores() {
  const { data, error, reload } = useLoad<ScoredRecycler[]>(() => adminAPI.recyclers.getAll({ status: 'approved', limit: 500 }));
  const [editing, setEditing] = useState<ScoredRecycler | null>(null);

  const columns: Column<ScoredRecycler>[] = [
    { heading: 'Recycler', render: (row) => <span className="font-semibold text-ink-1000">{row.companyName}</span> },
    { heading: 'Recycle Score', render: (row) => <ScoreText score={row.score} none="No reviews yet" /> },
    {
      heading: 'Score on a review site',
      render: (row) => <ScoreText score={row.outsideRating} source={row.outsideRating?.source} url={row.outsideRating?.url} none="Not added" />,
    },
    {
      heading: 'Actions',
      render: (row) => (
        <button type="button" onClick={() => setEditing(row)} className="panel-link whitespace-nowrap" aria-label={`${row.outsideRating ? 'Change' : 'Add'} the review site score of ${row.companyName}`}>
          {row.outsideRating ? 'Change' : 'Add score'}
        </button>
      ),
    },
  ];

  return (
    <section>
      <h2 className="text-lg font-bold text-ink-1000">Each recycler’s score</h2>
      <p className="mb-3 mt-1 text-sm text-ink-600">
        Customers see both next to the recycler’s prices. The Recycle Score comes from approved reviews below. You can also add the score
        the company has on Google or Trustpilot.
      </p>
      <DataTable columns={columns} rows={data || []} rowKey={(row) => row._id} loading={!data && !error} error={error} onRetry={reload} empty="No approved recyclers yet." />
      {editing && (
        <OutsideRatingModal
          recycler={editing}
          onClose={() => setEditing(null)}
          onSaved={() => {
            setEditing(null);
            reload();
          }}
        />
      )}
    </section>
  );
}

export default function AdminReviews() {
  const notify = useNotice();
  const [status, setStatus] = useState<'pending' | 'approved' | 'rejected' | 'all'>('pending');
  const [rating, setRating] = useState('all');
  const list = usePagedList<Review>({ load: adminAPI.reviews.getAll, filters: { status, rating }, pageSize: 10 });
  const { data: stats, reload: reloadStats } = useLoad<Stats>(adminAPI.reviews.getStats);
  const [busy, setBusy] = useState('');
  const [deleting, setDeleting] = useState<Review | null>(null);

  const run = async (review: Review, work: (id: string) => Promise<unknown>, done: string) => {
    setBusy(review._id);
    try {
      await work(review._id);
      notify(done);
      setDeleting(null);
      await Promise.all([list.reload(), reloadStats()]);
    } catch (error) {
      notify(errorText(error), 'error');
    } finally {
      setBusy('');
    }
  };

  const filtered = Boolean(list.search) || rating !== 'all';

  return (
    <PanelPage
      title="Reviews"
      subtitle="Customers can review a recycler once their sale is complete. Nothing shows on the website until you approve it."
      actions={<CsvButton name="reviews" columns={CSV} load={list.loadAll} />}
    >
      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard label="Recycle Score" value={stats ? (stats.approvedReviews ? `${stats.averageRating.toFixed(1)} / 5` : 'None yet') : '…'} hint="Average of approved reviews" />
        <StatCard label="On the website" value={stats?.approvedReviews ?? '…'} />
        <StatCard label="Waiting for you" value={stats?.pendingReviews ?? '…'} />
      </div>

      {/* Approving or removing a review changes these, so they load again with the counts */}
      <Scores key={stats && `${stats.approvedReviews} ${stats.averageRating}`} />

      <Tabs
        label="Reviews"
        value={status}
        onChange={setStatus}
        tabs={[
          { id: 'pending', label: 'Waiting for you', count: stats?.pendingReviews },
          { id: 'approved', label: 'On the website' },
          { id: 'rejected', label: 'Rejected' },
          { id: 'all', label: 'All' },
        ]}
      />

      <div className="flex flex-wrap gap-3">
        <SearchBox value={list.search} onChange={list.setSearch} placeholder="Search customer, order, recycler or review" />
        <select aria-label="Stars" value={rating} onChange={(event) => setRating(event.target.value)} className="panel-input pr-8">
          <option value="all">Any stars</option>
          {[5, 4, 3, 2, 1].map((stars) => (
            <option key={stars} value={stars}>
              {stars} {stars === 1 ? 'star' : 'stars'}
            </option>
          ))}
        </select>
      </div>

      {list.error || (list.loading && list.items.length === 0) ? (
        <Loading error={list.error} onRetry={list.reload} />
      ) : list.items.length === 0 ? (
        <p className="card px-6 py-14 text-center text-ink-600">
          {filtered ? 'No reviews match.' : status === 'pending' ? 'Nothing is waiting for you.' : 'No reviews here yet.'}
        </p>
      ) : (
        <ul className={`space-y-4 ${list.loading ? 'opacity-50' : ''}`}>
          {list.items.map((review) => {
            const order = review.orderId;
            return (
              <li key={review._id} className="card p-5 sm:p-6">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="font-bold text-ink-1000">{review.customerName}</p>
                    <p className="text-xs text-ink-500">
                      {review.customerEmail}, {shortDate(review.createdAt)}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <Stars rating={review.rating} />
                    <Badge tone={TONE[review.status]}>{LABEL[review.status]}</Badge>
                  </div>
                </div>
                <p className="mt-3 whitespace-pre-line break-words text-sm leading-relaxed text-ink-800">
                  {review.comment || <span className="text-ink-500">No comment, only stars.</span>}
                </p>
                {review.recyclerResponse && (
                  <div className="mt-4 rounded-xl bg-ink-100 px-4 py-3 text-sm">
                    <p className="text-xs font-semibold text-ink-1000">Reply from {review.recyclerId?.companyName}</p>
                    <p className="mt-1 whitespace-pre-line break-words text-ink-700">{review.recyclerResponse}</p>
                  </div>
                )}
                <div className="mt-4 flex flex-wrap items-center justify-between gap-4 border-t border-ink-200 pt-4">
                  <p className="text-sm text-ink-600">
                    {order ? (
                      <>
                        <Link to={`/panel/orders/${order._id}`} className="panel-link font-mono">
                          {order.orderNumber}
                        </Link>{' '}
                        {[order.deviceName, order.storage, titleCase(order.deviceCondition), order.amount && money(order.amount)].filter(Boolean).join(', ')}
                      </>
                    ) : (
                      'The order was deleted'
                    )}
                    {review.recyclerId && `, sold to ${review.recyclerId.companyName}`}
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {review.status !== 'approved' && (
                      <button
                        type="button"
                        disabled={busy === review._id}
                        onClick={() => run(review, adminAPI.reviews.approve, 'Approved. It’s on the website now.')}
                        className="panel-btn panel-btn-primary"
                      >
                        <Check aria-hidden="true" className="h-4 w-4" /> Approve
                      </button>
                    )}
                    {review.status !== 'rejected' && (
                      <button
                        type="button"
                        disabled={busy === review._id}
                        onClick={() => run(review, adminAPI.reviews.reject, review.status === 'approved' ? 'Taken off the website' : 'Rejected')}
                        className="panel-btn panel-btn-outline"
                      >
                        <X aria-hidden="true" className="h-4 w-4" /> {review.status === 'approved' ? 'Take off the website' : 'Reject'}
                      </button>
                    )}
                    <button type="button" onClick={() => setDeleting(review)} aria-label={`Delete the review by ${review.customerName}`} className="panel-btn panel-btn-outline">
                      <Trash2 aria-hidden="true" className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}
      <Pagination currentPage={list.page} totalPages={list.pages} totalItems={list.total} itemsPerPage={list.pageSize} onPageChange={list.setPage} />

      {deleting && (
        <ConfirmModal
          title="Delete this review?"
          confirmLabel="Delete review"
          danger
          busy={busy === deleting._id}
          onClose={() => setDeleting(null)}
          onConfirm={() => run(deleting, adminAPI.reviews.delete, 'Review deleted')}
        >
          It’s removed for good, and {deleting.customerName} can review the order again. Rejecting it keeps a record instead.
        </ConfirmModal>
      )}
    </PanelPage>
  );
}
