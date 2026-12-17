import { useState } from 'react';
import Badge from '../../components/panel/Badge';
import CsvButton from '../../components/panel/CsvButton';
import DataTable, { Column } from '../../components/panel/DataTable';
import { ConfirmModal } from '../../components/panel/Modal';
import { useNotice } from '../../components/panel/Notice';
import PanelPage from '../../components/panel/PanelPage';
import SearchBox from '../../components/panel/SearchBox';
import StatCard from '../../components/panel/StatCard';
import Pagination from '../../components/Pagination';
import { useLoad } from '../../hooks/useLoad';
import { usePagedList } from '../../hooks/usePagedList';
import { adminAPI } from '../../services/api';
import { CsvColumn } from '../../utils/csv';
import { errorText, shortDate } from '../../utils/format';

interface Subscriber {
  _id: string;
  email: string;
  status: 'active' | 'unsubscribed';
  createdAt: string;
  unsubscribedAt?: string;
}

const CSV: CsvColumn<Subscriber>[] = [
  ['Email', (row) => row.email],
  ['Status', (row) => (row.status === 'active' ? 'Subscribed' : 'Unsubscribed')],
  ['Joined', (row) => shortDate(row.createdAt)],
  ['Unsubscribed', (row) => shortDate(row.unsubscribedAt)],
];

export default function NewsletterSubscriptions() {
  const notify = useNotice();
  const [status, setStatus] = useState('all');
  const list = usePagedList<Subscriber>({ load: adminAPI.newsletters.getAll, filters: { status } });
  const { data: stats, reload: reloadStats } = useLoad<{ activeSubscribers: number; unsubscribedCount: number; recentSubscriptions: number }>(
    adminAPI.newsletters.getStats,
  );
  const [selected, setSelected] = useState<string[]>([]);
  const [deleting, setDeleting] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const picked = selected.filter((id) => list.items.some((row) => row._id === id));

  const run = async (work: () => Promise<unknown>, done: string) => {
    setBusy(true);
    try {
      await work();
      notify(done);
      setDeleting([]);
      setSelected([]);
      await Promise.all([list.reload(), reloadStats()]);
    } catch (error) {
      notify(errorText(error), 'error');
    } finally {
      setBusy(false);
    }
  };

  const columns: Column<Subscriber>[] = [
    { heading: 'Email', render: (row) => <span className="font-medium text-ink-1000">{row.email}</span> },
    { heading: 'Joined', render: (row) => shortDate(row.createdAt), className: 'whitespace-nowrap' },
    { heading: 'Status', render: (row) => (row.status === 'active' ? <Badge tone="green">Subscribed</Badge> : <Badge>Unsubscribed</Badge>) },
    {
      heading: 'Actions',
      render: (row) => (
        <span className="flex gap-3 whitespace-nowrap">
          <button
            type="button"
            disabled={busy}
            onClick={() =>
              run(
                () => adminAPI.newsletters.updateStatus(row._id, row.status === 'active' ? 'unsubscribed' : 'active'),
                row.status === 'active' ? 'Unsubscribed' : 'Subscribed again',
              )
            }
            className="panel-link"
          >
            {row.status === 'active' ? 'Unsubscribe' : 'Subscribe again'}
          </button>
          <button type="button" onClick={() => setDeleting([row._id])} className="font-semibold text-ink-600 hover:text-red-600">
            Delete
          </button>
        </span>
      ),
    },
  ];

  return (
    <PanelPage
      title="Newsletter"
      subtitle="People who signed up at the bottom of the website"
      actions={<CsvButton name="newsletter" columns={CSV} load={list.loadAll} />}
    >
      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard label="Subscribed" value={stats?.activeSubscribers ?? '…'} />
        <StatCard label="Joined in the last 30 days" value={stats?.recentSubscriptions ?? '…'} />
        <StatCard label="Unsubscribed" value={stats?.unsubscribedCount ?? '…'} />
      </div>
      <div className="flex flex-wrap gap-3">
        <SearchBox value={list.search} onChange={list.setSearch} placeholder="Search email" />
        <select aria-label="Status" value={status} onChange={(event) => setStatus(event.target.value)} className="panel-input pr-8">
          <option value="all">Everyone</option>
          <option value="active">Subscribed</option>
          <option value="unsubscribed">Unsubscribed</option>
        </select>
        {picked.length > 0 && (
          <button type="button" onClick={() => setDeleting(picked)} className="panel-btn panel-btn-outline">
            Delete {picked.length} picked
          </button>
        )}
      </div>
      <DataTable
        columns={columns}
        rows={list.items}
        rowKey={(row) => row._id}
        loading={list.loading}
        error={list.error}
        onRetry={list.reload}
        empty={list.search || status !== 'all' ? 'No emails match.' : 'Nobody has signed up yet.'}
        selected={picked}
        onSelect={setSelected}
      />
      <Pagination currentPage={list.page} totalPages={list.pages} totalItems={list.total} itemsPerPage={list.pageSize} onPageChange={list.setPage} />

      {deleting.length > 0 && (
        <ConfirmModal
          title={deleting.length === 1 ? 'Delete this email?' : `Delete ${deleting.length} emails?`}
          confirmLabel="Delete"
          danger
          busy={busy}
          onClose={() => setDeleting([])}
          onConfirm={() =>
            run(() => (deleting.length === 1 ? adminAPI.newsletters.delete(deleting[0]) : adminAPI.newsletters.bulkDelete(deleting)), 'Deleted')
          }
        >
          This can’t be undone.
        </ConfirmModal>
      )}
    </PanelPage>
  );
}
