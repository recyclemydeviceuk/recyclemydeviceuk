import { FileText, MessageSquare, PoundSterling, Recycle, ShoppingBag, Smartphone, Star, Users } from 'lucide-react';
import { Link } from 'react-router-dom';
import Badge, { statusTone } from '../components/panel/Badge';
import DataTable, { Column } from '../components/panel/DataTable';
import Loading from '../components/panel/Loading';
import OrderLink from '../components/panel/OrderLink';
import PanelPage from '../components/panel/PanelPage';
import StatCard from '../components/panel/StatCard';
import { useLoad } from '../hooks/useLoad';
import { adminAPI } from '../services/api';
import { money, shortDate, titleCase } from '../utils/format';

interface RecentOrder {
  _id: string;
  orderNumber: string;
  customerName: string;
  deviceId?: { name: string } | null;
  deviceName?: string;
  recyclerId?: { companyName: string } | null;
  recyclerName?: string;
  amount: number;
  status: string;
  createdAt: string;
}

interface DashboardStats {
  overview: {
    totalOrders: number;
    totalUsers: number;
    totalRecyclers: number;
    totalDevices: number;
    totalRevenue: number;
    pendingOrders: number;
    pendingRecyclers: number;
  };
  trends: { ordersThisMonth: number; ordersLastMonth: number };
  recentOrders: RecentOrder[];
}

const COLUMNS: Column<RecentOrder>[] = [
  {
    heading: 'Order',
    render: (order) => (
      <OrderLink to={`/panel/orders/${order._id}`} number={order.orderNumber} />
    ),
  },
  { heading: 'Placed', render: (order) => shortDate(order.createdAt), className: 'whitespace-nowrap' },
  { heading: 'Customer', render: (order) => order.customerName },
  { heading: 'Phone', render: (order) => order.deviceId?.name || order.deviceName },
  { heading: 'Recycler', render: (order) => order.recyclerId?.companyName || order.recyclerName },
  { heading: 'Price', render: (order) => money(order.amount), right: true },
  { heading: 'Status', render: (order) => <Badge tone={statusTone(order.status)}>{titleCase(order.status.replace(/_/g, ' '))}</Badge> },
];

export default function AdminPanel() {
  const { data, error, reload } = useLoad<DashboardStats>(adminAPI.dashboard.getStats);
  const { data: contacts } = useLoad<{ unreadContacts: number }>(adminAPI.contacts.getStats);
  const { data: reviews } = useLoad<{ pendingReviews: number }>(adminAPI.reviews.getStats);

  if (!data) {
    return (
      <PanelPage title="Dashboard">
        <Loading error={error} onRetry={reload} />
      </PanelPage>
    );
  }
  const { overview, trends } = data;

  return (
    <PanelPage title="Dashboard" subtitle="What needs you today, and how things are going">
      <section aria-labelledby="to-do">
        <h2 id="to-do" className="mb-3 text-lg font-bold text-ink-1000">
          Waiting for you
        </h2>
        <div className="grid gap-4 sm:grid-cols-3">
          <StatCard icon={Star} label="Reviews to check" value={reviews?.pendingReviews ?? '…'} to="/panel/reviews" />
          <StatCard icon={MessageSquare} label="Unread messages" value={contacts?.unreadContacts ?? '…'} to="/panel/contact-submissions" />
          <StatCard icon={Recycle} label="Recyclers to approve" value={overview.pendingRecyclers} to="/panel/recyclers" />
        </div>
      </section>

      <section aria-labelledby="totals">
        <h2 id="totals" className="mb-3 text-lg font-bold text-ink-1000">
          Totals
        </h2>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
          <StatCard
            icon={ShoppingBag}
            label="Orders"
            value={overview.totalOrders}
            hint={`${trends.ordersThisMonth} this month, ${trends.ordersLastMonth} last month`}
            to="/panel/orders"
          />
          <StatCard icon={PoundSterling} label="Paid to customers" value={money(overview.totalRevenue)} hint="Completed orders" to="/panel/accounts" />
          <StatCard icon={Users} label="Customers" value={overview.totalUsers} to="/panel/customers" />
          <StatCard icon={Recycle} label="Active recyclers" value={overview.totalRecyclers} to="/panel/recyclers" />
          <StatCard icon={Smartphone} label="Phones listed" value={overview.totalDevices} to="/panel/devices" />
        </div>
      </section>

      <section aria-labelledby="latest">
        <div className="mb-3 flex items-end justify-between gap-3">
          <h2 id="latest" className="text-lg font-bold text-ink-1000">
            Latest orders
          </h2>
          <Link to="/panel/orders" className="panel-link text-sm">
            See all orders
          </Link>
        </div>
        <DataTable columns={COLUMNS} rows={data.recentOrders} rowKey={(order) => order._id} empty="No orders yet." />
      </section>

      <Link to="/panel/blog/add" className="panel-btn panel-btn-outline">
        <FileText aria-hidden="true" className="h-4 w-4" />
        Write a blog article
      </Link>
    </PanelPage>
  );
}
