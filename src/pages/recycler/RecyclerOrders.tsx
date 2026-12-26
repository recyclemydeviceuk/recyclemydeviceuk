import { ExternalLink } from 'lucide-react';
import { useState } from 'react';
import { Navigate, useSearchParams } from 'react-router-dom';
import Pagination from '../../components/Pagination';
import Badge, { SentBadge, statusTone } from '../../components/panel/Badge';
import CsvButton from '../../components/panel/CsvButton';
import DataTable, { Column } from '../../components/panel/DataTable';
import { ConfirmModal } from '../../components/panel/Modal';
import { useNotice } from '../../components/panel/Notice';
import OrderLink from '../../components/panel/OrderLink';
import PanelPage from '../../components/panel/PanelPage';
import SearchBox from '../../components/panel/SearchBox';
import {
  OFFER_LABELS,
  orderCsv,
  phoneDetails,
  phoneName,
  RecyclerOrder,
  statusLabel,
} from '../../components/recycler/orders';
import { emailsCustomer, ONE_AT_A_TIME, StatusOption } from '../../data/orderStatuses';
import { useComeBack } from '../../hooks/useComeBack';
import { useLoad } from '../../hooks/useLoad';
import { usePagedList } from '../../hooks/usePagedList';
import { recyclerAPI } from '../../services/api';
import { errorText, money, shortDate } from '../../utils/format';

export default function RecyclerOrders() {
  const notify = useNotice();
  const [params] = useSearchParams();
  const [status, setStatus] = useState('all');
  const [payment, setPayment] = useState('all');
  const [selected, setSelected] = useState<string[]>([]);
  const [newStatus, setNewStatus] = useState('');
  const [confirming, setConfirming] = useState(false);
  const [saving, setSaving] = useState(false);

  const list = usePagedList<RecyclerOrder>({ load: recyclerAPI.orders.getAll, filters: { status, paymentStatus: payment } });
  const { data: statuses } = useLoad<StatusOption[]>(recyclerAPI.orders.getOrderStatuses);
  const { data: payments } = useLoad<StatusOption[]>(recyclerAPI.orders.getPaymentStatuses);
  const { data: counts, reload: reloadCounts } = useLoad<{ _id: string; count: number }[]>(recyclerAPI.orders.getStats);

  // Only orders still on screen can be changed together
  const picked = selected.filter((id) => list.items.some((order) => order._id === id));

  const refresh = () => {
    list.reload();
    reloadCounts();
  };
  useComeBack(refresh);

  const updatePicked = async () => {
    setSaving(true);
    try {
      const { modifiedCount = 0 } = (await recyclerAPI.orders.bulkUpdate(picked, newStatus)) as { modifiedCount?: number };
      notify(`${modifiedCount} ${modifiedCount === 1 ? 'order' : 'orders'} changed to ${statusLabel(statuses, newStatus)}`);
      setSelected([]);
      setNewStatus('');
      refresh();
    } catch (error) {
      notify(errorText(error, 'We couldn’t change these orders. Please try again.'), 'error');
    } finally {
      setSaving(false);
      setConfirming(false);
    }
  };

  const columns: Column<RecyclerOrder>[] = [
    {
      heading: 'Order',
      className: 'whitespace-nowrap',
      render: (order) => (
        <>
          <OrderLink to={`/recycler/orders/${order._id}`} number={order.orderNumber} />
          <span className="block text-xs text-ink-500">{shortDate(order.createdAt)}</span>
        </>
      ),
    },
    {
      heading: 'Phone',
      className: 'min-w-44',
      render: (order) => (
        <>
          <span className="font-medium text-ink-1000">{phoneName(order)}</span>
          <span className="block text-xs text-ink-500">{phoneDetails(order)}</span>
        </>
      ),
    },
    { heading: 'Customer', className: 'min-w-28', render: (order) => order.customerName },
    {
      heading: 'Customer posted',
      render: (order) => (
        <>
          <SentBadge answer={order.customerSent?.answer} />
          {order.trackingNumber && <span className="mt-1 block font-mono text-xs text-ink-500">{order.trackingNumber}</span>}
        </>
      ),
    },
    {
      heading: 'Status',
      render: (order) => (
        <>
          <Badge tone={statusTone(order.status)}>{statusLabel(statuses, order.status)}</Badge>
          {order.counterOffer && (
            <span className="mt-1 block max-w-36 text-xs text-ink-500">
              {money(order.counterOffer.amendedPrice)}: {OFFER_LABELS[order.counterOffer.status].toLowerCase()}
            </span>
          )}
        </>
      ),
    },
    {
      heading: 'Price',
      right: true,
      render: (order) => (
        <>
          <span className="font-semibold text-ink-1000">{money(order.amount)}</span>
          {order.paymentStatus !== 'pending' && (
            <span className={`block text-xs font-medium ${order.paymentStatus === 'failed' ? 'text-red-600' : 'text-brand-700'}`}>
              {statusLabel(payments, order.paymentStatus)}
            </span>
          )}
        </>
      ),
    },
    {
      heading: 'Details',
      right: true,
      render: (order) => (
        <OrderLink to={`/recycler/orders/${order._id}`} number={order.orderNumber} className="panel-btn panel-btn-outline">
          Open
          <ExternalLink aria-hidden="true" className="h-4 w-4" />
        </OrderLink>
      ),
    },
  ];

  const countOf = (name: string) => counts?.find(({ _id }) => _id === name)?.count || 0;
  const tabs = [
    { name: 'all', label: 'All', count: counts?.reduce((sum, { count }) => sum + count, 0) || 0 },
    // Only the steps that have orders, so the row stays short
    ...(statuses || [])
      .map(({ name }) => ({ name, label: statusLabel(statuses, name), count: countOf(name) }))
      .filter(({ name, count }) => count > 0 || name === status),
  ];

  // Orders used to open on top of this list
  const oldLink = params.get('order');
  if (oldLink) return <Navigate to={`/recycler/orders/${encodeURIComponent(oldLink)}`} replace />;

  return (
    <>
      <PanelPage
        title="Orders"
        subtitle="Phones customers have sold to you"
        actions={<CsvButton name="orders" columns={orderCsv(statuses, payments)} load={list.loadAll} />}
      >
        <div className="space-y-4">
          <div className="flex flex-wrap gap-2">
            {tabs.map(({ name, label, count }) => (
              <button key={name} type="button" aria-pressed={status === name} onClick={() => setStatus(name)} className={`pill ${status === name ? 'pill-on' : 'pill-off'}`}>
                {label}
                {counts && <span className="ml-1.5 tabular-nums opacity-70">{count}</span>}
              </button>
            ))}
          </div>
          <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
            <SearchBox value={list.search} onChange={list.setSearch} placeholder="Search by order number, customer or phone" />
            <select aria-label="Payment" value={payment} onChange={(event) => setPayment(event.target.value)} className="panel-input">
              <option value="all">All payments</option>
              {payments?.map(({ _id, name }) => (
                <option key={_id} value={name}>
                  Payment: {statusLabel(payments, name)}
                </option>
              ))}
            </select>
          </div>
        </div>

        {picked.length > 0 && (
          <div className="card flex flex-wrap items-center gap-3 p-4">
            <p className="text-sm font-semibold text-ink-1000">{picked.length} selected</p>
            <select aria-label="New status" value={newStatus} onChange={(event) => setNewStatus(event.target.value)} className="panel-input">
              <option value="">Change status to…</option>
              {statuses
                ?.filter(({ name }) => !ONE_AT_A_TIME.includes(name))
                .map(({ _id, name }) => (
                  <option key={_id} value={name}>
                    {statusLabel(statuses, name)}
                  </option>
                ))}
            </select>
            <button type="button" disabled={!newStatus} onClick={() => setConfirming(true)} className="panel-btn panel-btn-primary">
              Change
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
          empty={list.search || status !== 'all' || payment !== 'all' ? 'No orders match your search' : 'No orders yet'}
          selected={picked}
          onSelect={setSelected}
        />
        <Pagination currentPage={list.page} totalPages={list.pages} totalItems={list.total} itemsPerPage={list.pageSize} onPageChange={list.setPage} />
      </PanelPage>
      {confirming && (
        <ConfirmModal
          title={`Change ${picked.length} ${picked.length === 1 ? 'order' : 'orders'}?`}
          confirmLabel="Change status"
          busy={saving}
          onConfirm={updatePicked}
          onClose={() => setConfirming(false)}
        >
          The new status will be <strong>{statusLabel(statuses, newStatus)}</strong>.{emailsCustomer(statuses, newStatus) && ' Each customer gets an email about it.'}
        </ConfirmModal>
      )}
    </>
  );
}
