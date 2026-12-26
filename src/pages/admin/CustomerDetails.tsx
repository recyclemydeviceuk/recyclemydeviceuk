import { useParams } from 'react-router-dom';
import Badge, { statusTone } from '../../components/panel/Badge';
import DataTable, { Column } from '../../components/panel/DataTable';
import Facts from '../../components/panel/Facts';
import Loading from '../../components/panel/Loading';
import OrderLink from '../../components/panel/OrderLink';
import PanelPage from '../../components/panel/PanelPage';
import StatCard from '../../components/panel/StatCard';
import { useLoad } from '../../hooks/useLoad';
import { adminAPI } from '../../services/api';
import { money, shortDate, titleCase } from '../../utils/format';

interface CustomerOrder {
  id: string;
  orderNumber: string;
  device: string;
  amount: number;
  status: string;
  recycler: string;
  createdAt: string;
}

interface CustomerDetail {
  customer: { name: string; email: string; phone: string; address: string; city: string; postcode: string; joinedDate: string };
  stats: { totalOrders: number; completedOrders: number; totalEarned: number };
  orders: CustomerOrder[];
}

const COLUMNS: Column<CustomerOrder>[] = [
  {
    heading: 'Order',
    render: (order) => (
      <OrderLink to={`/panel/orders/${order.id}`} number={order.orderNumber} />
    ),
  },
  { heading: 'Placed', render: (order) => shortDate(order.createdAt), className: 'whitespace-nowrap' },
  { heading: 'Phone', render: (order) => order.device },
  { heading: 'Recycler', render: (order) => order.recycler },
  { heading: 'Price', render: (order) => money(order.amount), right: true },
  { heading: 'Status', render: (order) => <Badge tone={statusTone(order.status)}>{titleCase(order.status.replace(/_/g, ' '))}</Badge> },
];

export default function CustomerDetails() {
  const { id = '' } = useParams<{ id: string }>();
  const { data, error, reload } = useLoad<CustomerDetail>(() => adminAPI.customers.getById(id), id);
  const back = { to: '/panel/customers', label: 'All customers' };

  if (!data) {
    return (
      <PanelPage title="Customer" back={back}>
        <Loading error={error} onRetry={reload} />
      </PanelPage>
    );
  }
  const { customer, stats, orders } = data;

  return (
    <PanelPage title={customer.name} subtitle={`First order ${shortDate(customer.joinedDate)}`} back={back}>
      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard label="Orders" value={stats.totalOrders} />
        <StatCard label="Completed" value={stats.completedOrders} />
        <StatCard label="Paid to them" value={money(stats.totalEarned)} />
      </div>
      <section className="card p-5 sm:p-6">
        <Facts
          items={[
            ['Email', <a href={`mailto:${customer.email}`} className="panel-link">{customer.email}</a>],
            ['Phone number', <a href={`tel:${customer.phone}`} className="panel-link">{customer.phone}</a>],
            ['Address', [customer.address, customer.city, customer.postcode].filter(Boolean).join(', ')],
          ]}
        />
      </section>
      <section>
        <h2 className="mb-3 text-lg font-bold text-ink-1000">Orders</h2>
        <DataTable columns={COLUMNS} rows={orders} rowKey={(order) => order.id} empty="No orders." />
      </section>
    </PanelPage>
  );
}
