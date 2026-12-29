import { Loader2 } from 'lucide-react';
import { FormEvent, useState } from 'react';
import { Link } from 'react-router-dom';
import Badge, { Tone } from '../../components/panel/Badge';
import CsvButton from '../../components/panel/CsvButton';
import DataTable, { Column } from '../../components/panel/DataTable';
import Field from '../../components/panel/Field';
import Modal from '../../components/panel/Modal';
import { useNotice } from '../../components/panel/Notice';
import PanelPage from '../../components/panel/PanelPage';
import { OutsideRatingModal, ScoredRecycler, ScoreText } from '../../components/panel/RecyclerScores';
import SearchBox from '../../components/panel/SearchBox';
import Tabs from '../../components/panel/Tabs';
import Pagination from '../../components/Pagination';
import { useLoad } from '../../hooks/useLoad';
import { usePagedList } from '../../hooks/usePagedList';
import { adminAPI } from '../../services/api';
import { CsvColumn } from '../../utils/csv';
import { errorText, shortDate, titleCase } from '../../utils/format';

export interface Partner extends ScoredRecycler {
  name: string;
  email: string;
  phone: string;
  website?: string;
  logo?: string;
  usps?: string[];
  isActive: boolean;
  businessDescription?: string;
  address?: string;
  city?: string;
  postcode?: string;
  status: string;
  lastLogin?: string;
  createdAt: string;
}

export interface RecyclerApplication {
  _id: string;
  companyName: string;
  name: string;
  email: string;
  phone: string;
  website?: string;
  businessDescription?: string;
  status: string;
  emailVerified?: boolean;
  createdAt: string;
  processedAt?: string;
  processedBy?: { email?: string } | null;
  rejectionReason?: string;
}

export const recyclerTone = (status: string): Tone =>
  ({ approved: 'green', pending: 'outline', rejected: 'red', suspended: 'red' } as Record<string, Tone>)[status] || 'grey';

/** Recyclers type their address with or without the https:// part. */
export const webAddress = (website: string) => (/^https?:\/\//i.test(website) ? website : `https://${website}`);

const address = (partner: Partner) => [partner.address, partner.city, partner.postcode].filter(Boolean).join(', ');

const PARTNER_CSV: CsvColumn<Partner>[] = [
  ['Company', (row) => row.companyName],
  ['Contact', (row) => row.name],
  ['Email', (row) => row.email],
  ['Phone number', (row) => row.phone],
  ['Website', (row) => row.website],
  ['Address', address],
  ['Recycle Score', (row) => row.score?.average],
  ['Reviews', (row) => row.score?.count],
  ['Review site', (row) => row.outsideRating?.source],
  ['Review site score', (row) => row.outsideRating?.average],
  ['Review site reviews', (row) => row.outsideRating?.count],
  ['Status', (row) => row.status],
  ['Joined', (row) => shortDate(row.createdAt)],
  ['Last signed in', (row) => shortDate(row.lastLogin)],
];

const APPLICATION_CSV: CsvColumn<RecyclerApplication>[] = [
  ['Company', (row) => row.companyName],
  ['Contact', (row) => row.name],
  ['Email', (row) => row.email],
  ['Email checked', (row) => (row.emailVerified ? 'yes' : 'no')],
  ['Phone number', (row) => row.phone],
  ['Website', (row) => row.website],
  ['About', (row) => row.businessDescription],
  ['Status', (row) => row.status],
  ['Applied', (row) => shortDate(row.createdAt)],
  ['Answered', (row) => shortDate(row.processedAt)],
];

/** Moves a recycler to another sign-in email, for example when it wants its orders to go to a different inbox. */
function SignInEmailModal({ recycler, onClose, onSaved }: { recycler: Partner; onClose: () => void; onSaved: () => void }) {
  const notify = useNotice();
  const [email, setEmail] = useState('');
  const [busy, setBusy] = useState(false);

  const save = async (event: FormEvent) => {
    event.preventDefault();
    setBusy(true);
    try {
      await adminAPI.recyclers.update(recycler._id, { email: email.trim() });
      notify(`${recycler.companyName} now signs in with ${email.trim().toLowerCase()}`);
      onSaved();
    } catch (error) {
      notify(errorText(error), 'error');
      setBusy(false);
    }
  };

  return (
    <Modal
      title={`${recycler.companyName}’s sign-in email`}
      onClose={onClose}
      footer={
        <>
          <button type="button" onClick={onClose} className="panel-btn panel-btn-outline">
            Cancel
          </button>
          <button type="submit" form="sign-in-email" disabled={busy} className="panel-btn panel-btn-primary">
            {busy && <Loader2 aria-hidden="true" className="h-4 w-4 animate-spin" />}
            Change email
          </button>
        </>
      }
    >
      <form id="sign-in-email" onSubmit={save} className="space-y-4">
        <p className="text-sm text-ink-700">
          Now: <strong className="break-all font-semibold text-ink-1000">{recycler.email}</strong>
        </p>
        <Field label="New email" hint="Sign-in codes, new orders and invoices go here.">
          <input data-first type="email" required maxLength={200} autoComplete="off" value={email} onChange={(event) => setEmail(event.target.value)} className="panel-input w-full" />
        </Field>
        <p className="text-sm text-ink-700">The old email stops working straight away, and anyone signed in with it is signed out.</p>
      </form>
    </Modal>
  );
}

function Partners() {
  const notify = useNotice();
  const [status, setStatus] = useState('all');
  const list = usePagedList<Partner>({ load: adminAPI.recyclers.getAll, filters: { status } });
  const [changing, setChanging] = useState<Partner | null>(null);
  const [scoring, setScoring] = useState<Partner | null>(null);
  const [moving, setMoving] = useState<Partner | null>(null);
  const [reason, setReason] = useState('');
  const [busy, setBusy] = useState(false);
  const suspended = changing?.status === 'suspended';

  const change = async (event: FormEvent) => {
    event.preventDefault();
    if (!changing) return;
    setBusy(true);
    try {
      await (suspended ? adminAPI.recyclers.activate(changing._id, reason.trim()) : adminAPI.recyclers.suspend(changing._id, reason.trim()));
      notify(suspended ? `${changing.companyName} can buy again` : `${changing.companyName} is suspended`);
      setChanging(null);
      setReason('');
      await list.reload();
    } catch (error) {
      notify(errorText(error), 'error');
    } finally {
      setBusy(false);
    }
  };

  const columns: Column<Partner>[] = [
    {
      heading: 'Company',
      render: (row) => (
        <span className="flex items-center gap-3">
          {row.logo && <img src={row.logo} alt="" className="h-10 w-10 flex-shrink-0 rounded-lg border border-ink-200 object-contain" />}
          <Link to={`/panel/recyclers/edit/${row._id}`} className="panel-link">
            {row.companyName}
          </Link>
        </span>
      ),
    },
    {
      heading: 'Contact',
      render: (row) => (
        <>
          <span className="font-medium text-ink-1000">{row.name}</span>
          <span className="block text-xs text-ink-500">{row.email}</span>
          <button type="button" onClick={() => setMoving(row)} aria-label={`Change ${row.companyName}’s sign-in email`} className="panel-link mt-1 whitespace-nowrap text-xs">
            Change sign-in email
          </button>
        </>
      ),
    },
    {
      heading: 'Reviews',
      render: (row) => (
        <>
          <ScoreText score={row.score} none="No reviews yet" />
          {row.outsideRating && (
            <span className="mt-2 block">
              <ScoreText score={row.outsideRating} source={row.outsideRating.source} url={row.outsideRating.url} none="" />
            </span>
          )}
          <button type="button" onClick={() => setScoring(row)} className="panel-link mt-1 whitespace-nowrap text-xs">
            {row.outsideRating ? 'Change score' : 'Add Google or Trustpilot score'}
          </button>
        </>
      ),
    },
    { heading: 'Phone number', render: (row) => row.phone, className: 'whitespace-nowrap' },
    { heading: 'Joined', render: (row) => shortDate(row.createdAt), className: 'whitespace-nowrap' },
    { heading: 'Last signed in', render: (row) => shortDate(row.lastLogin) || 'Never', className: 'whitespace-nowrap' },
    { heading: 'Status', render: (row) => <Badge tone={recyclerTone(row.status)}>{titleCase(row.status)}</Badge> },
    {
      heading: 'Actions',
      render: (row) => (
        <span className="flex items-center gap-4">
          <Link to={`/panel/recyclers/edit/${row._id}`} aria-label={`Edit ${row.companyName}`} className="panel-link">
            Edit
          </Link>
          {['approved', 'suspended'].includes(row.status) && (
            <button type="button" onClick={() => setChanging(row)} className="panel-link">
              {row.status === 'suspended' ? 'Reactivate' : 'Suspend'}
            </button>
          )}
        </span>
      ),
    },
  ];

  return (
    <>
      <div className="flex flex-wrap gap-3">
        <SearchBox value={list.search} onChange={list.setSearch} placeholder="Search company, contact or email" />
        <select aria-label="Status" value={status} onChange={(event) => setStatus(event.target.value)} className="panel-input pr-8">
          <option value="all">Every status</option>
          <option value="approved">Approved</option>
          <option value="suspended">Suspended</option>
        </select>
        <CsvButton name="recyclers" columns={PARTNER_CSV} load={list.loadAll} />
      </div>
      <DataTable
        columns={columns}
        rows={list.items}
        rowKey={(row) => row._id}
        loading={list.loading}
        error={list.error}
        onRetry={list.reload}
        empty={list.search || status !== 'all' ? 'No recyclers match.' : 'No recyclers yet. Approve an application to add one.'}
      />
      <Pagination currentPage={list.page} totalPages={list.pages} totalItems={list.total} itemsPerPage={list.pageSize} onPageChange={list.setPage} />

      {scoring && (
        <OutsideRatingModal
          recycler={scoring}
          onClose={() => setScoring(null)}
          onSaved={() => {
            setScoring(null);
            list.reload();
          }}
        />
      )}

      {moving && (
        <SignInEmailModal
          recycler={moving}
          onClose={() => setMoving(null)}
          onSaved={() => {
            setMoving(null);
            list.reload();
          }}
        />
      )}

      {changing && (
        <Modal
          title={`${suspended ? 'Reactivate' : 'Suspend'} ${changing.companyName}?`}
          onClose={() => setChanging(null)}
          footer={
            <>
              <button type="button" onClick={() => setChanging(null)} className="panel-btn panel-btn-outline">
                Cancel
              </button>
              <button type="submit" form="change-recycler" disabled={busy} className={`panel-btn ${suspended ? 'panel-btn-primary' : 'panel-btn-danger'}`}>
                {busy && <Loader2 aria-hidden="true" className="h-4 w-4 animate-spin" />}
                {suspended ? 'Reactivate' : 'Suspend'}
              </button>
            </>
          }
        >
          <form id="change-recycler" onSubmit={change} className="space-y-4">
            <p className="text-sm text-ink-700">
              {suspended
                ? 'Its prices show on the website again and it can sign in.'
                : 'Its prices come off the website and it can’t sign in until you reactivate it.'}{' '}
              We email the reason to {changing.email}.
            </p>
            <Field label="Reason">
              <textarea value={reason} onChange={(event) => setReason(event.target.value)} required rows={3} maxLength={500} className="panel-input w-full" />
            </Field>
          </form>
        </Modal>
      )}
    </>
  );
}

function Applications() {
  const [status, setStatus] = useState('all');
  const list = usePagedList<RecyclerApplication>({ load: adminAPI.recyclerApplications.getAll, filters: { status } });

  const columns: Column<RecyclerApplication>[] = [
    {
      heading: 'Company',
      render: (row) => (
        <Link to={`/panel/recyclers/${row._id}`} className="panel-link">
          {row.companyName}
        </Link>
      ),
    },
    {
      heading: 'Contact',
      render: (row) => (
        <>
          <span className="font-medium text-ink-1000">{row.name}</span>
          <span className="block text-xs text-ink-500">{row.email}</span>
        </>
      ),
    },
    { heading: 'Email checked', render: (row) => (row.emailVerified ? <Badge tone="green">Yes</Badge> : <Badge>No</Badge>) },
    { heading: 'Phone number', render: (row) => row.phone, className: 'whitespace-nowrap' },
    { heading: 'Applied', render: (row) => shortDate(row.createdAt), className: 'whitespace-nowrap' },
    { heading: 'Status', render: (row) => <Badge tone={recyclerTone(row.status)}>{titleCase(row.status)}</Badge> },
    {
      heading: 'Actions',
      render: (row) => (
        <Link to={`/panel/recyclers/${row._id}`} className="panel-link">
          {row.status === 'pending' ? 'Review' : 'View'}
        </Link>
      ),
    },
  ];

  return (
    <>
      <div className="flex flex-wrap gap-3">
        <SearchBox value={list.search} onChange={list.setSearch} placeholder="Search company, contact, email or phone" />
        <select aria-label="Status" value={status} onChange={(event) => setStatus(event.target.value)} className="panel-input pr-8">
          <option value="all">Every status</option>
          <option value="pending">Waiting for you</option>
          <option value="approved">Approved</option>
          <option value="rejected">Rejected</option>
        </select>
        <CsvButton name="recycler-applications" columns={APPLICATION_CSV} load={list.loadAll} />
      </div>
      <DataTable
        columns={columns}
        rows={list.items}
        rowKey={(row) => row._id}
        loading={list.loading}
        error={list.error}
        onRetry={list.reload}
        empty={list.search || status !== 'all' ? 'No applications match.' : 'No applications yet. They come from the Become a Seller page.'}
      />
      <Pagination currentPage={list.page} totalPages={list.pages} totalItems={list.total} itemsPerPage={list.pageSize} onPageChange={list.setPage} />
    </>
  );
}

export default function RecyclerManagement() {
  const { data: stats } = useLoad<{ pending: number }>(adminAPI.recyclerApplications.getStats);
  const [tab, setTab] = useState<'partners' | 'applications' | null>(null);
  const shown = tab || (stats?.pending ? 'applications' : 'partners');

  return (
    <PanelPage title="Recyclers" subtitle="The companies that buy phones on the website">
      <Tabs
        label="Recyclers"
        value={shown}
        onChange={setTab}
        tabs={[
          { id: 'partners', label: 'Recyclers' },
          { id: 'applications', label: 'Applications', count: stats?.pending },
        ]}
      />
      {shown === 'partners' ? <Partners /> : <Applications />}
    </PanelPage>
  );
}
