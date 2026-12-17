import { PoundSterling, ShoppingBag, Smartphone, Star } from 'lucide-react';
import { useState } from 'react';
import Badge from '../../components/panel/Badge';
import CsvButton from '../../components/panel/CsvButton';
import DataTable, { Column } from '../../components/panel/DataTable';
import Facts from '../../components/panel/Facts';
import Modal from '../../components/panel/Modal';
import PanelPage from '../../components/panel/PanelPage';
import SearchBox from '../../components/panel/SearchBox';
import StatCard from '../../components/panel/StatCard';
import Pagination from '../../components/Pagination';
import { usePagedList } from '../../hooks/usePagedList';
import { adminAPI } from '../../services/api';
import { CsvColumn } from '../../utils/csv';
import { money, shortDate, titleCase } from '../../utils/format';

interface Metric {
  id: string;
  companyName: string;
  contactPerson: string;
  email: string;
  phone: string;
  address: string;
  status: string;
  totalCustomers: number;
  totalOrders: number;
  totalDevicesPurchased: number;
  totalPayout: number;
  averageDevicePrice: number;
  lastPurchaseDate: string | null;
  /** Compared with last month. Null when last month had no orders. */
  growthRate: number | null;
  rating: number;
  reviewCount: number;
  topBrands: string[];
  businessActive: boolean;
  logo?: string;
}

interface Body {
  data: {
    metrics: Metric[];
    overview: { totalRevenue: number; totalOrders: number; devicesBought: number; averageRating: number; topPerformer: string | null };
  };
}

const CSV: CsvColumn<Metric>[] = [
  ['Recycler', (row) => row.companyName],
  ['Status', (row) => row.status],
  ['Orders', (row) => row.totalOrders],
  ['Customers', (row) => row.totalCustomers],
  ['Phones bought', (row) => row.totalDevicesPurchased],
  ['Paid to customers (£)', (row) => row.totalPayout.toFixed(2)],
  ['Average price (£)', (row) => row.averageDevicePrice.toFixed(2)],
  ['Growth on last month (%)', (row) => row.growthRate],
  ['Recycle Score', (row) => (row.reviewCount ? row.rating : '')],
  ['Reviews', (row) => row.reviewCount],
  ['Last phone bought', (row) => shortDate(row.lastPurchaseDate)],
];

const score = (row: Metric) => (row.reviewCount ? `${row.rating.toFixed(1)} out of 5` : 'No reviews yet');
const growth = (row: Metric) => (row.growthRate === null ? 'Not enough orders yet' : `${row.growthRate > 0 ? '+' : ''}${row.growthRate}%`);

export default function RecyclerMetrics() {
  const [status, setStatus] = useState('all');
  const list = usePagedList<Metric>({
    load: adminAPI.metrics.getRecyclers,
    filters: { status },
    pick: (body: Body) => body.data.metrics,
  });
  const [open, setOpen] = useState<Metric | null>(null);
  const overview = (list.body as Body | null)?.data.overview;

  const columns: Column<Metric>[] = [
    {
      heading: 'Recycler',
      className: 'min-w-48',
      render: (row) => (
        <span className="flex items-center gap-3">
          {row.logo && <img src={row.logo} alt="" className="h-10 w-10 flex-shrink-0 rounded-lg border border-ink-200 object-contain" />}
          <button type="button" onClick={() => setOpen(row)} className="panel-link text-left">
            {row.companyName}
          </button>
        </span>
      ),
    },
    { heading: 'Orders', render: (row) => row.totalOrders, right: true },
    { heading: 'Phones bought', render: (row) => row.totalDevicesPurchased, right: true },
    { heading: 'Paid to customers', render: (row) => money(row.totalPayout), right: true },
    { heading: 'Average price', render: (row) => money(row.averageDevicePrice), right: true },
    { heading: 'Recycle Score', render: (row) => score(row), className: 'whitespace-nowrap' },
    { heading: 'Last phone bought', render: (row) => shortDate(row.lastPurchaseDate) || 'None yet', className: 'whitespace-nowrap' },
    { heading: 'Status', render: (row) => <Badge tone={row.status === 'active' ? 'green' : 'red'}>{titleCase(row.status)}</Badge> },
  ];

  return (
    <PanelPage
      title="Recycler Metrics"
      subtitle="How much each recycler buys, and how customers rate them"
      actions={<CsvButton name="recycler-metrics" columns={CSV} load={list.loadAll} />}
    >
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard icon={ShoppingBag} label="Orders" value={overview?.totalOrders ?? '…'} />
        <StatCard icon={Smartphone} label="Phones bought" value={overview?.devicesBought ?? '…'} hint={overview?.topPerformer ? `Most by ${overview.topPerformer}` : undefined} />
        <StatCard icon={PoundSterling} label="Paid to customers" value={overview ? money(overview.totalRevenue) : '…'} />
        <StatCard icon={Star} label="Average score" value={overview ? (overview.averageRating ? `${overview.averageRating.toFixed(1)} / 5` : 'None yet') : '…'} hint="From approved reviews" />
      </div>

      <div className="flex flex-wrap gap-3">
        <SearchBox value={list.search} onChange={list.setSearch} placeholder="Search company, contact or email" />
        <select aria-label="Status" value={status} onChange={(event) => setStatus(event.target.value)} className="panel-input pr-8">
          <option value="all">Every status</option>
          <option value="active">Active</option>
          <option value="suspended">Suspended</option>
        </select>
      </div>

      <DataTable
        columns={columns}
        rows={list.items}
        rowKey={(row) => row.id}
        loading={list.loading}
        error={list.error}
        onRetry={list.reload}
        empty={list.search || status !== 'all' ? 'No recyclers match.' : 'No recyclers yet.'}
      />
      <Pagination currentPage={list.page} totalPages={list.pages} totalItems={list.total} itemsPerPage={list.pageSize} onPageChange={list.setPage} />

      {open && (
        <Modal title={open.companyName} onClose={() => setOpen(null)} wide>
          <Facts
            items={[
              ['Orders', open.totalOrders.toString()],
              ['Different customers', open.totalCustomers.toString()],
              ['Phones bought', open.totalDevicesPurchased.toString()],
              ['Paid to customers', money(open.totalPayout)],
              ['Average price', money(open.averageDevicePrice)],
              ['Recycle Score', `${score(open)}${open.reviewCount ? ` from ${open.reviewCount} ${open.reviewCount === 1 ? 'review' : 'reviews'}` : ''}`],
              ['Compared with last month', growth(open)],
              ['Brands it buys most', open.topBrands.join(', ')],
              ['Contact', open.contactPerson],
              ['Email', <a href={`mailto:${open.email}`} className="panel-link">{open.email}</a>],
              ['Phone number', <a href={`tel:${open.phone}`} className="panel-link">{open.phone}</a>],
              ['Address', open.address],
            ]}
          />
        </Modal>
      )}
    </PanelPage>
  );
}
