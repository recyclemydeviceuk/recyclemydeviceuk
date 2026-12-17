import { Loader2 } from 'lucide-react';
import { FormEvent, useState } from 'react';
import { Link } from 'react-router-dom';
import Badge, { Tone } from '../../components/panel/Badge';
import CsvButton from '../../components/panel/CsvButton';
import DataTable, { Column } from '../../components/panel/DataTable';
import Facts from '../../components/panel/Facts';
import Field from '../../components/panel/Field';
import Modal, { ConfirmModal } from '../../components/panel/Modal';
import { useNotice } from '../../components/panel/Notice';
import PanelPage from '../../components/panel/PanelPage';
import SearchBox from '../../components/panel/SearchBox';
import StatCard from '../../components/panel/StatCard';
import Pagination from '../../components/Pagination';
import { useLoad } from '../../hooks/useLoad';
import { usePagedList } from '../../hooks/usePagedList';
import { adminAPI } from '../../services/api';
import { CsvColumn } from '../../utils/csv';
import { dateTime, errorText, shortDate } from '../../utils/format';

interface Contact {
  _id: string;
  name: string;
  email: string;
  phone?: string;
  orderNumber?: string;
  subject?: string;
  message: string;
  status: string;
  isRead: boolean;
  response?: string;
  respondedAt?: string;
  createdAt: string;
}

const STATUSES: Record<string, { label: string; tone: Tone }> = {
  new: { label: 'New', tone: 'outline' },
  in_progress: { label: 'In progress', tone: 'grey' },
  resolved: { label: 'Answered', tone: 'green' },
  closed: { label: 'Closed', tone: 'grey' },
};

const CSV: CsvColumn<Contact>[] = [
  ['Received', (row) => dateTime(row.createdAt)],
  ['Name', (row) => row.name],
  ['Email', (row) => row.email],
  ['Phone number', (row) => row.phone],
  ['Order number', (row) => row.orderNumber],
  ['Subject', (row) => row.subject],
  ['Message', (row) => row.message],
  ['Status', (row) => STATUSES[row.status]?.label || row.status],
  ['Reply', (row) => row.response],
  ['Replied', (row) => shortDate(row.respondedAt)],
];

export default function ContactSubmissions() {
  const notify = useNotice();
  const [status, setStatus] = useState('all');
  const list = usePagedList<Contact>({ load: adminAPI.contacts.getAll, filters: { status } });
  const { data: stats, reload: reloadStats } = useLoad<{ totalContacts: number; unreadContacts: number; repliedContacts: number }>(adminAPI.contacts.getStats);
  const [openId, setOpenId] = useState('');
  const [reply, setReply] = useState('');
  const [busy, setBusy] = useState(false);
  const [deleting, setDeleting] = useState<Contact | null>(null);
  const open = list.items.find((row) => row._id === openId);

  const refresh = () => Promise.all([list.reload(), reloadStats()]);

  const run = async (work: () => Promise<unknown>, done: string) => {
    setBusy(true);
    try {
      await work();
      notify(done);
      await refresh();
      return true;
    } catch (error) {
      notify(errorText(error), 'error');
      return false;
    } finally {
      setBusy(false);
    }
  };

  const show = (contact: Contact) => {
    setReply('');
    setOpenId(contact._id);
    if (!contact.isRead) adminAPI.contacts.markAsRead(contact._id).then(refresh, () => undefined);
  };

  const sendReply = async (event: FormEvent) => {
    event.preventDefault();
    if (open && (await run(() => adminAPI.contacts.reply(open._id, reply.trim()), `Reply sent to ${open.email}`))) setOpenId('');
  };

  const columns: Column<Contact>[] = [
    {
      heading: 'From',
      render: (row) => (
        <span className="flex items-start gap-2">
          {!row.isRead && <span aria-label="Unread" className="mt-1.5 h-2 w-2 flex-shrink-0 rounded-full bg-brand" />}
          <span>
            <button type="button" onClick={() => show(row)} className="panel-link text-left">
              {row.name}
            </button>
            <span className="block text-xs text-ink-500">{row.email}</span>
          </span>
        </span>
      ),
    },
    {
      heading: 'Message',
      render: (row) => (
        <span className="block min-w-56 max-w-md">
          {row.subject && <span className="block font-semibold text-ink-1000">{row.subject}</span>}
          <span className="line-clamp-2">{row.message}</span>
        </span>
      ),
    },
    { heading: 'Order', render: (row) => row.orderNumber && <span className="font-mono">{row.orderNumber}</span> },
    { heading: 'Received', render: (row) => shortDate(row.createdAt), className: 'whitespace-nowrap' },
    { heading: 'Status', render: (row) => <Badge tone={STATUSES[row.status]?.tone}>{STATUSES[row.status]?.label || row.status}</Badge> },
    {
      heading: 'Actions',
      render: (row) => (
        <span className="flex gap-3">
          <button type="button" onClick={() => show(row)} className="panel-link">
            Open
          </button>
          <button type="button" onClick={() => setDeleting(row)} className="font-semibold text-ink-600 hover:text-red-600">
            Delete
          </button>
        </span>
      ),
    },
  ];

  return (
    <PanelPage
      title="Contact Forms"
      subtitle="Messages from the Contact page"
      actions={<CsvButton name="contact-messages" columns={CSV} load={list.loadAll} />}
    >
      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard label="Messages" value={stats?.totalContacts ?? '…'} />
        <StatCard label="Unread" value={stats?.unreadContacts ?? '…'} />
        <StatCard label="Answered" value={stats?.repliedContacts ?? '…'} />
      </div>
      <div className="flex flex-wrap gap-3">
        <SearchBox value={list.search} onChange={list.setSearch} placeholder="Search name, email, order or message" />
        <select aria-label="Status" value={status} onChange={(event) => setStatus(event.target.value)} className="panel-input pr-8">
          <option value="all">Every status</option>
          {Object.entries(STATUSES).map(([name, { label }]) => (
            <option key={name} value={name}>
              {label}
            </option>
          ))}
        </select>
      </div>
      <DataTable
        columns={columns}
        rows={list.items}
        rowKey={(row) => row._id}
        loading={list.loading}
        error={list.error}
        onRetry={list.reload}
        empty={list.search || status !== 'all' ? 'No messages match.' : 'No messages yet.'}
      />
      <Pagination currentPage={list.page} totalPages={list.pages} totalItems={list.total} itemsPerPage={list.pageSize} onPageChange={list.setPage} />

      {open && (
        <Modal
          title={open.subject || `Message from ${open.name}`}
          wide
          onClose={() => setOpenId('')}
          footer={
            <button type="submit" form="reply" disabled={busy || !reply.trim()} className="panel-btn panel-btn-primary">
              {busy && <Loader2 aria-hidden="true" className="h-4 w-4 animate-spin" />}
              Send reply
            </button>
          }
        >
          <div className="space-y-6">
            <Facts
              items={[
                ['From', open.name],
                ['Email', <a href={`mailto:${open.email}`} className="panel-link">{open.email}</a>],
                ['Phone number', open.phone && <a href={`tel:${open.phone}`} className="panel-link">{open.phone}</a>],
                [
                  'Order number',
                  open.orderNumber && (
                    <Link to={`/track-order?order=${encodeURIComponent(open.orderNumber)}`} target="_blank" className="panel-link font-mono">
                      {open.orderNumber}
                    </Link>
                  ),
                ],
                ['Received', dateTime(open.createdAt)],
              ]}
            />
            <p className="whitespace-pre-line break-words rounded-2xl bg-ink-100 p-4 text-sm leading-relaxed text-ink-1000">{open.message}</p>
            <Field label="Status">
              <select
                value={open.status}
                disabled={busy}
                onChange={(event) => run(() => adminAPI.contacts.updateStatus(open._id, event.target.value), 'Status changed')}
                className="panel-input w-full sm:w-56"
              >
                {Object.entries(STATUSES).map(([name, { label }]) => (
                  <option key={name} value={name}>
                    {label}
                  </option>
                ))}
              </select>
            </Field>
            {open.response && (
              <div>
                <p className="text-sm font-bold text-ink-1000">You replied {dateTime(open.respondedAt)}</p>
                <p className="mt-2 whitespace-pre-line break-words text-sm leading-relaxed text-ink-700">{open.response}</p>
              </div>
            )}
            <form id="reply" onSubmit={sendReply}>
              <Field label={open.response ? 'Reply again' : 'Your reply'} hint={`It’s emailed to ${open.email} with their message underneath.`}>
                <textarea value={reply} onChange={(event) => setReply(event.target.value)} rows={5} maxLength={5000} className="panel-input w-full" />
              </Field>
            </form>
          </div>
        </Modal>
      )}

      {deleting && (
        <ConfirmModal
          title={`Delete ${deleting.name}’s message?`}
          confirmLabel="Delete message"
          danger
          busy={busy}
          onClose={() => setDeleting(null)}
          onConfirm={async () => {
            if (await run(() => adminAPI.contacts.delete(deleting._id), 'Message deleted')) setDeleting(null);
          }}
        >
          This can’t be undone.
        </ConfirmModal>
      )}
    </PanelPage>
  );
}
