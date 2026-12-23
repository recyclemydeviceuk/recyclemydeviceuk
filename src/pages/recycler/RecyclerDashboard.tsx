import { Banknote, CalendarClock, Clock, ShoppingBag, Star } from 'lucide-react';
import { Link } from 'react-router-dom';
import Badge, { SentBadge, statusTone } from '../../components/panel/Badge';
import DataTable, { Column } from '../../components/panel/DataTable';
import Loading from '../../components/panel/Loading';
import PanelPage from '../../components/panel/PanelPage';
import StatCard from '../../components/panel/StatCard';
import { phoneDetails, phoneName, RecyclerOrder, statusLabel } from '../../components/recycler/orders';
import { useRecycler } from '../../contexts/RecyclerContext';
import { RecyclerOffer } from '../../data/offer';
import { StatusOption } from '../../data/orderStatuses';
import { useLoad } from '../../hooks/useLoad';
import { recyclerAPI } from '../../services/api';
import { ApiResult } from '../../services/apiTypes';
import { money, shortDate } from '../../utils/format';

interface Stats {
  orders: { total: number; active: number; completed: number; thisMonth: number; lastMonth: number };
  revenue: { total: number; average: number; pending: number };
  rating: { average: string; total: number };
}

interface Dashboard {
  stats: Stats;
  recent: RecyclerOrder[];
  statuses: StatusOption[];
  /** Null when the offer couldn't be loaded: no reminder then. */
  offer: RecyclerOffer | null;
}

const loadDashboard = async () => {
  const [stats, recent, statuses, terms] = (await Promise.all([
    recyclerAPI.dashboard.getStats(),
    recyclerAPI.dashboard.getRecentOrders(6),
    recyclerAPI.orders.getOrderStatuses(),
    recyclerAPI.terms.get().catch(() => null),
  ])) as [ApiResult<Stats>, ApiResult<RecyclerOrder[]>, ApiResult<StatusOption[]>, ApiResult<{ offer: RecyclerOffer }> | null];
  return { data: { stats: stats.data, recent: recent.data || [], statuses: statuses.data || [], offer: terms?.data?.offer || null } };
};

export default function RecyclerDashboard() {
  const { profile } = useRecycler();
  const { data, error, reload } = useLoad<Dashboard>(loadDashboard);
  const subtitle = profile?.companyName && `Welcome back, ${profile.companyName}`;

  if (!data || error) {
    return (
      <PanelPage title="Dashboard" subtitle={subtitle}>
        <Loading error={error} onRetry={reload} />
      </PanelPage>
    );
  }

  const { orders, revenue, rating } = data.stats;
  const columns: Column<RecyclerOrder>[] = [
    {
      heading: 'Order',
      className: 'whitespace-nowrap',
      render: (order) => (
        <>
          <Link to={`/recycler/orders?order=${order._id}`} className="panel-link font-mono">
            {order.orderNumber}
          </Link>
          <span className="block text-xs text-ink-500">{shortDate(order.createdAt)}</span>
        </>
      ),
    },
    {
      heading: 'Phone',
      className: 'min-w-52',
      render: (order) => (
        <span className="flex items-center gap-3">
          {order.deviceId?.image && <img src={order.deviceId.image} alt="" className="h-10 w-10 flex-shrink-0 object-contain" />}
          <span>
            <span className="font-medium text-ink-1000">{phoneName(order)}</span>
            <span className="block text-xs text-ink-500">{phoneDetails(order)}</span>
          </span>
        </span>
      ),
    },
    { heading: 'Customer', render: (order) => order.customerName },
    { heading: 'Customer posted', render: (order) => <SentBadge answer={order.customerSent?.answer} /> },
    { heading: 'Status', render: (order) => <Badge tone={statusTone(order.status)}>{statusLabel(data.statuses, order.status)}</Badge> },
    { heading: 'Price', right: true, render: (order) => <span className="font-semibold text-ink-1000">{money(order.amount)}</span> },
  ];

  return (
    <PanelPage title="Dashboard" subtitle={subtitle}>
      {data.offer && (!data.offer.payPeriod || !data.offer.priceHeldDays) && (
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-brand-50 p-4 ring-1 ring-inset ring-brand sm:p-5">
          <div className="flex min-w-0 flex-1 basis-80 items-start gap-3">
            <CalendarClock aria-hidden="true" className="mt-0.5 h-5 w-5 flex-shrink-0 text-brand-700" />
            <div>
              <p className="font-bold text-ink-1000">Choose your pay period</p>
              <p className="mt-0.5 text-sm text-ink-700">
                Customers see how soon you pay in your row on every phone page. Until you choose, it says “Bank transfer”.
              </p>
            </div>
          </div>
          <Link to="/recycler/terms" className="panel-btn panel-btn-primary">
            Choose pay period
          </Link>
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          icon={ShoppingBag}
          label="Orders this month"
          value={orders.thisMonth}
          hint={`${orders.lastMonth} last month, ${orders.total} in total`}
          to="/recycler/accounts"
        />
        <StatCard icon={Clock} label="Open orders" value={orders.active} hint={`${money(revenue.pending)} to pay when they complete`} to="/recycler/orders" />
        <StatCard
          icon={Banknote}
          label="Paid to customers"
          value={money(revenue.total)}
          hint={orders.completed > 0 ? `${money(revenue.average)} on average, ${orders.completed} completed` : 'No completed orders yet'}
          to="/recycler/accounts"
        />
        <StatCard
          icon={Star}
          label="Recycle Score"
          value={rating.total > 0 ? `${rating.average} / 5` : 'No score yet'}
          hint={rating.total > 0 ? `From ${rating.total} ${rating.total === 1 ? 'review' : 'reviews'}` : 'It starts with your first review'}
          to="/recycler/reviews"
        />
      </div>

      <section>
        <div className="mb-3 flex items-center justify-between gap-3">
          <h2 className="text-lg font-bold text-ink-1000">Newest orders</h2>
          <Link to="/recycler/orders" className="panel-link text-sm">
            View all orders
          </Link>
        </div>
        <DataTable columns={columns} rows={data.recent} rowKey={(order) => order._id} empty="No orders yet" />
      </section>
    </PanelPage>
  );
}
