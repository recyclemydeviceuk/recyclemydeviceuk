import { PoundSterling, Repeat, Users } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import CsvButton from '../../components/panel/CsvButton';
import DataTable, { Column } from '../../components/panel/DataTable';
import PanelPage from '../../components/panel/PanelPage';
import SearchBox from '../../components/panel/SearchBox';
import StatCard from '../../components/panel/StatCard';
import Pagination from '../../components/Pagination';
import { usePagedList } from '../../hooks/usePagedList';
import { adminAPI } from '../../services/api';
import { CsvColumn } from '../../utils/csv';
import { money, shortDate } from '../../utils/format';

interface Customer {
  id: string;
  name: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  postcode: string;
  totalOrders: number;
  completedOrders: number;
  totalEarned: number;
  lastOrderDate: string;
  joinedDate: string;
  devices: string[];
}

interface Body {
  data: {
    customers: Customer[];
    stats: { totalCustomers: number; totalPayout: number; averageOrderValue: number; repeatCustomers: number };
  };
}

const CSV: CsvColumn<Customer>[] = [
  ['Name', (row) => row.name],
  ['Email', (row) => row.email],
  ['Phone number', (row) => row.phone],
  ['Address', (row) => [row.address, row.city, row.postcode].filter(Boolean).join(', ')],
  ['Orders', (row) => row.totalOrders],
  ['Completed', (row) => row.completedOrders],
  ['Paid to them (£)', (row) => row.totalEarned.toFixed(2)],
  ['Phones', (row) => row.devices],
  ['First order', (row) => shortDate(row.joinedDate)],
  ['Last order', (row) => shortDate(row.lastOrderDate)],
];

export default function CustomerManagement() {
  const [sortBy, setSortBy] = useState('recent');
  const list = usePagedList<Customer>({
    load: adminAPI.customers.getAll,
    filters: { sortBy },
    pick: (body: Body) => body.data.customers,
  });
  const stats = (list.body as Body | null)?.data.stats;

  const columns: Column<Customer>[] = [
    {
      heading: 'Customer',
      render: (row) => (
        <>
          <Link to={`/panel/customers/${encodeURIComponent(row.id)}`} className="panel-link">
            {row.name}
          </Link>
          <span className="block text-xs text-ink-500">{row.email}</span>
        </>
      ),
    },
    { heading: 'Phone number', render: (row) => row.phone, className: 'whitespace-nowrap' },
    { heading: 'Town', render: (row) => [row.city, row.postcode].filter(Boolean).join(', ') },
    { heading: 'Phones', render: (row) => row.devices.join(', ') },
    { heading: 'Orders', render: (row) => row.totalOrders, right: true },
    { heading: 'Paid to them', render: (row) => money(row.totalEarned), right: true },
    { heading: 'Last order', render: (row) => shortDate(row.lastOrderDate), className: 'whitespace-nowrap' },
  ];

  return (
    <PanelPage
      title="Customers"
      subtitle="Everyone who has placed an order"
      actions={<CsvButton name="customers" columns={CSV} load={list.loadAll} />}
    >
      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard icon={Users} label="Customers" value={stats?.totalCustomers ?? '…'} />
        <StatCard icon={Repeat} label="Ordered more than once" value={stats?.repeatCustomers ?? '…'} />
        <StatCard
          icon={PoundSterling}
          label="Paid to customers"
          value={stats ? money(stats.totalPayout) : '…'}
          hint={stats && stats.averageOrderValue > 0 ? `${money(stats.averageOrderValue)} an order on average` : undefined}
        />
      </div>
      <div className="flex flex-wrap gap-3">
        <SearchBox value={list.search} onChange={list.setSearch} placeholder="Search name, email, phone or postcode" />
        <select aria-label="Sort by" value={sortBy} onChange={(event) => setSortBy(event.target.value)} className="panel-input pr-8">
          <option value="recent">Newest order first</option>
          <option value="totalOrders">Most orders</option>
          <option value="totalEarned">Paid the most</option>
          <option value="name">Name, A to Z</option>
        </select>
      </div>
      <DataTable
        columns={columns}
        rows={list.items}
        rowKey={(row) => row.id}
        loading={list.loading}
        error={list.error}
        onRetry={list.reload}
        empty={list.search ? 'No customers match.' : 'No customers yet. They appear here with their first order.'}
      />
      <Pagination currentPage={list.page} totalPages={list.pages} totalItems={list.total} itemsPerPage={list.pageSize} onPageChange={list.setPage} />
    </PanelPage>
  );
}
