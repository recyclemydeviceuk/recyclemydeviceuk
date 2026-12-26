import { ExternalLink, Trash2 } from 'lucide-react';
import { useState } from 'react';
import Badge, { SentBadge, statusTone } from '../../components/panel/Badge';
import CsvButton from '../../components/panel/CsvButton';
import DataTable, { Column } from '../../components/panel/DataTable';
import { ConfirmModal } from '../../components/panel/Modal';
import { useNotice } from '../../components/panel/Notice';
import OrderLink from '../../components/panel/OrderLink';
import PanelPage from '../../components/panel/PanelPage';
import SearchBox from '../../components/panel/SearchBox';
import StatCard from '../../components/panel/StatCard';
import Pagination from '../../components/Pagination';
import { emailsCustomer, ONE_AT_A_TIME, StatusOption } from '../../data/orderStatuses';
import { useComeBack } from '../../hooks/useComeBack';
import { useLoad } from '../../hooks/useLoad';
import { usePagedList } from '../../hooks/usePagedList';
import { adminAPI } from '../../services/api';
import { CsvColumn } from '../../utils/csv';
import { errorText, money, shortDate, titleCase } from '../../utils/format';

interface AdminOrder {
  _id: string;
  orderNumber: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  address?: string;
  city?: string;
  postcode?: string;
  deviceId?: { _id: string; name: string } | null;
  deviceName?: string;
  recyclerId?: { _id: string; companyName: string } | null;
  recyclerName?: string;
  deviceCondition: string;
  storage?: string;
  postageOption?: string;
  amount: number;
  status: string;
  paymentStatus: string;
  customerSent?: { answer?: 'yes' | 'no' };
  trackingNumber?: string;
  receivedAt?: string;
  completedAt?: string;
  createdAt: string;
  counterOffer?: { status: string; amendedPrice: number; originalPrice: number } | null;
}

const phoneName = (order: AdminOrder) => order.deviceId?.name || order.deviceName || '';
const recyclerName = (order: AdminOrder) => order.recyclerId?.companyName || order.recyclerName || '';

const label = (options: StatusOption[] | null, name: string) => options?.find((option) => option.name === name)?.label || titleCase(name.replace(/_/g, ' '));

const csv = (statuses: StatusOption[] | null, payments: StatusOption[] | null): CsvColumn<AdminOrder>[] => [
  ['Order number', (order) => order.orderNumber],
  ['Placed', (order) => shortDate(order.createdAt)],
  ['Customer', (order) => order.customerName],
  ['Email', (order) => order.customerEmail],
  ['Phone number', (order) => order.customerPhone],
  ['Address', (order) => [order.address, order.city, order.postcode].filter(Boolean).join(', ')],
  ['Phone', phoneName],
  ['Storage', (order) => order.storage],
  ['Condition', (order) => titleCase(order.deviceCondition)],
  ['Recycler', recyclerName],
  ['Price (£)', (order) => order.amount.toFixed(2)],
  ['Status', (order) => label(statuses, order.status)],
  ['Payment', (order) => label(payments, order.paymentStatus)],
  ['Postage', (order) => (order.postageOption === 'send_pack' ? 'Pack sent' : 'Print label')],
  ['Customer posted it', (order) => order.customerSent?.answer],
  ['Tracking number', (order) => order.trackingNumber],
  ['Phone received', (order) => shortDate(order.receivedAt)],
  ['Completed', (order) => shortDate(order.completedAt)],
];

export default function Orders() {
  const notify = useNotice();
  const [status, setStatus] = useState('all');
  const [paymentStatus, setPaymentStatus] = useState('all');
  const list = usePagedList<AdminOrder>({ load: adminAPI.orders.getAll, filters: { status, paymentStatus } });
  useComeBack(list.reload);
  const { data: statuses } = useLoad<StatusOption[]>(() => adminAPI.utilities.list('order-statuses'));
  const { data: payments } = useLoad<StatusOption[]>(() => adminAPI.utilities.list('payment-statuses'));
  const [selected, setSelected] = useState<string[]>([]);
  const [bulkStatus, setBulkStatus] = useState('');
  const [deleting, setDeleting] = useState<AdminOrder | null>(null);
  const [busy, setBusy] = useState(false);

  const stats = (list.body as { stats?: { totalOrders: number; pendingOrders: number; totalRevenue: number } } | null)?.stats;
  const picked = selected.filter((id) => list.items.some((order) => order._id === id));

  const run = async (work: () => Promise<unknown>, done: string) => {
    setBusy(true);
    try {
      await work();
      notify(done);
      setSelected([]);
      setDeleting(null);
      setBulkStatus('');
      await list.reload();
    } catch (error) {
      notify(errorText(error), 'error');
    } finally {
      setBusy(false);
    }
  };

  const columns: Column<AdminOrder>[] = [
    {
      heading: 'Order',
      render: (order) => (
        <>
          <OrderLink to={`/panel/orders/${order._id}`} number={order.orderNumber} />
          <span className="block whitespace-nowrap text-xs text-ink-500">{shortDate(order.createdAt)}</span>
        </>
      ),
    },
    {
      heading: 'Customer',
      render: (order) => (
        <>
          <span className="font-medium text-ink-1000">{order.customerName}</span>
          <span className="block text-xs text-ink-500">{order.customerEmail}</span>
        </>
      ),
    },
    {
      heading: 'Phone',
      className: 'min-w-40',
      render: (order) => (
        <>
          <span className="font-medium text-ink-1000">{phoneName(order)}</span>
          <span className="block text-xs text-ink-500">{[order.storage, titleCase(order.deviceCondition)].filter(Boolean).join(', ')}</span>
        </>
      ),
    },
    { heading: 'Recycler', render: (order) => recyclerName(order) || 'None', className: 'min-w-32' },
    {
      heading: 'Price',
      right: true,
      render: (order) => (
        <>
          <span className="font-semibold text-ink-1000">{money(order.amount)}</span>
          {order.counterOffer?.status === 'pending' && (
            <span className="block whitespace-nowrap text-xs text-ink-500">New offer {money(order.counterOffer.amendedPrice)}</span>
          )}
        </>
      ),
    },
    { heading: 'Status', render: (order) => <Badge tone={statusTone(order.status)}>{label(statuses, order.status)}</Badge> },
    { heading: 'Customer posted', render: (order) => <SentBadge answer={order.customerSent?.answer} /> },
    { heading: 'Payment', render: (order) => <Badge tone={statusTone(order.paymentStatus)}>{label(payments, order.paymentStatus)}</Badge> },
    {
      heading: 'Actions',
      render: (order) => (
        <span className="flex items-center gap-3">
          <OrderLink to={`/panel/orders/${order._id}`} number={order.orderNumber} className="panel-link inline-flex items-center gap-1">
            View
            <ExternalLink aria-hidden="true" className="h-3.5 w-3.5" />
          </OrderLink>
          <button type="button" onClick={() => setDeleting(order)} aria-label={`Delete order ${order.orderNumber}`} className="text-ink-500 hover:text-red-600">
            <Trash2 className="h-4 w-4" />
          </button>
        </span>
      ),
    },
  ];

  return (
    <PanelPage
      title="Orders"
      subtitle="Every order customers have placed"
      actions={<CsvButton name="orders" columns={csv(statuses, payments)} load={list.loadAll} />}
    >
      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard label="All orders" value={stats?.totalOrders ?? '…'} />
        <StatCard label="Waiting for the phone" value={stats?.pendingOrders ?? '…'} />
        <StatCard label="Paid to customers" value={stats ? money(stats.totalRevenue) : '…'} hint="Completed orders" />
      </div>

      <div className="flex flex-wrap gap-3">
        <SearchBox value={list.search} onChange={list.setSearch} placeholder="Search order, customer, phone or recycler" />
        <select aria-label="Order status" value={status} onChange={(event) => setStatus(event.target.value)} className="panel-input pr-8">
          <option value="all">Every status</option>
          {statuses?.map((option) => (
            <option key={option._id} value={option.name}>
              {option.label}
            </option>
          ))}
        </select>
        <select aria-label="Payment status" value={paymentStatus} onChange={(event) => setPaymentStatus(event.target.value)} className="panel-input pr-8">
          <option value="all">Every payment</option>
          {payments?.map((option) => (
            <option key={option._id} value={option.name}>
              {option.label}
            </option>
          ))}
        </select>
      </div>

      {picked.length > 0 && (
        <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-brand bg-brand-50 px-4 py-3">
          <p className="text-sm font-semibold text-ink-1000">
            {picked.length} {picked.length === 1 ? 'order' : 'orders'} picked
          </p>
          <select aria-label="New status" value={bulkStatus} onChange={(event) => setBulkStatus(event.target.value)} className="panel-input pr-8">
            <option value="">Change status to…</option>
            {statuses
              ?.filter(({ name }) => !ONE_AT_A_TIME.includes(name))
              .map((option) => (
                <option key={option._id} value={option.name}>
                  {option.label}
                </option>
              ))}
          </select>
          <button
            type="button"
            disabled={!bulkStatus || busy}
            onClick={() => run(() => adminAPI.orders.bulkUpdate(picked, bulkStatus), `Orders updated.${emailsCustomer(statuses, bulkStatus) ? ' Their customers have been emailed.' : ''}`)}
            className="panel-btn panel-btn-primary"
          >
            Apply
          </button>
          <button type="button" onClick={() => setSelected([])} className="panel-link text-sm">
            Clear
          </button>
        </div>
      )}

      <DataTable
        columns={columns}
        rows={list.items}
        rowKey={(order) => order._id}
        loading={list.loading}
        error={list.error}
        onRetry={list.reload}
        empty={list.search || status !== 'all' || paymentStatus !== 'all' ? 'No orders match.' : 'No orders yet.'}
        selected={picked}
        onSelect={setSelected}
      />
      <Pagination currentPage={list.page} totalPages={list.pages} totalItems={list.total} itemsPerPage={list.pageSize} onPageChange={list.setPage} />

      {deleting && (
        <ConfirmModal
          title={`Delete order ${deleting.orderNumber}?`}
          confirmLabel="Delete order"
          danger
          busy={busy}
          onClose={() => setDeleting(null)}
          onConfirm={() => run(() => adminAPI.orders.delete(deleting._id), 'Order deleted')}
        >
          {deleting.customerName}’s order for {phoneName(deleting)} will be removed for good, and from the accounts too. To keep a record,
          change its status to Cancelled instead.
        </ConfirmModal>
      )}
    </PanelPage>
  );
}
