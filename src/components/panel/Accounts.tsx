import { Banknote, PackageCheck, PoundSterling, Send, ShoppingBag } from 'lucide-react';
import { useEffect, useState } from 'react';
import { ApiResult } from '../../services/apiTypes';
import { CsvColumn } from '../../utils/csv';
import { errorText, money, monthName, shortDate, titleCase } from '../../utils/format';
import { SentBadge } from './Badge';
import CsvButton from './CsvButton';
import DataTable, { Column } from './DataTable';
import StatCard from './StatCard';

export interface Totals {
  ordersReceived: number;
  customersSent: number;
  phonesReceived: number;
  completed: number;
  paidOut: number;
  /** Left out when a recycler isn't shown the fees. */
  fees?: number;
}

export interface RecyclerTotals extends Totals {
  recyclerId: string;
  name: string;
  logo: string;
}

export interface AccountMonth {
  month: string;
  feePerOrder?: number;
  feePerPhone?: number;
  totals: Totals;
  /** Only in the admin panel. */
  recyclers?: RecyclerTotals[];
}

export interface AccountOrder {
  orderNumber: string;
  recycler: string;
  device: string;
  storage: string;
  condition: string;
  status: string;
  amount: number;
  customerSent: '' | 'yes' | 'no';
  placedAt: string;
  receivedAt: string | null;
  completedAt: string | null;
  fees?: number;
}

const TOTAL_COLUMNS: CsvColumn<Totals>[] = [
  ['Orders received', (row) => row.ordersReceived],
  ['Customers who said they posted', (row) => row.customersSent],
  ['Phones received', (row) => row.phonesReceived],
  ['Completed', (row) => row.completed],
  ['Paid to customers (£)', (row) => row.paidOut.toFixed(2)],
];

const feeColumn: CsvColumn<{ fees?: number }> = ['Fees (£)', (row) => (row.fees || 0).toFixed(2)];

const orderColumns = (admin: boolean, showFees: boolean): CsvColumn<AccountOrder>[] => [
  ['Order number', (order) => order.orderNumber],
  ...(admin ? [['Recycler', (order) => order.recycler] as CsvColumn<AccountOrder>] : []),
  ['Phone', (order) => order.device],
  ['Storage', (order) => order.storage],
  ['Condition', (order) => titleCase(order.condition)],
  ['Status', (order) => order.status],
  ['Price (£)', (order) => order.amount.toFixed(2)],
  ['Customer posted it', (order) => order.customerSent],
  ['Order placed', (order) => shortDate(order.placedAt)],
  ['Phone received', (order) => shortDate(order.receivedAt)],
  ['Completed', (order) => shortDate(order.completedAt)],
  ...(showFees ? [feeColumn] : []),
];

interface AccountsProps {
  months: AccountMonth[];
  admin?: boolean;
  showFees: boolean;
  loadOrders: (month: string) => Promise<unknown>;
}

/** One month at a time: the totals, each recycler's share (admin) and every order behind them. */
export default function Accounts({ months, admin = false, showFees, loadOrders }: AccountsProps) {
  const [chosen, setChosen] = useState(months[0]?.month || '');
  const [orders, setOrders] = useState<AccountOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [attempt, setAttempt] = useState(0);
  const current = months.find(({ month }) => month === chosen) || months[0];
  const month = current?.month;

  useEffect(() => {
    if (!month) return;
    let cancelled = false;
    setLoading(true);
    setError('');
    loadOrders(month)
      .then((response) => !cancelled && setOrders((response as ApiResult<AccountOrder[]>).data || []))
      .catch((failure) => !cancelled && setError(errorText(failure, 'We couldn’t load these orders.')))
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
    // loadOrders is the same API call every time
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [month, attempt]);

  if (!current) return null;
  const { totals } = current;
  const perOrder = current.feePerOrder || 0;
  const perPhone = current.feePerPhone || 0;

  const recyclerColumns: Column<RecyclerTotals>[] = [
    {
      heading: 'Recycler',
      render: ({ name, logo }) => (
        <span className="flex items-center gap-3 font-semibold text-ink-1000">
          {logo && <img src={logo} alt="" className="h-8 w-8 rounded-lg border border-ink-200 object-contain" />}
          {name}
        </span>
      ),
    },
    { heading: 'Orders received', render: (row) => row.ordersReceived, right: true },
    { heading: 'Customer posted', render: (row) => row.customersSent, right: true },
    { heading: 'Phones received', render: (row) => row.phonesReceived, right: true },
    { heading: 'Completed', render: (row) => row.completed, right: true },
    { heading: 'Paid to customers', render: (row) => money(row.paidOut), right: true },
    { heading: 'Fees', render: (row) => <span className="font-semibold text-ink-1000">{money(row.fees)}</span>, right: true },
  ];

  const lineColumns: Column<AccountOrder>[] = [
    { heading: 'Order', render: (order) => <span className="font-mono font-semibold text-ink-1000">{order.orderNumber}</span> },
    ...(admin ? [{ heading: 'Recycler', render: (order: AccountOrder) => order.recycler, className: 'min-w-32' }] : []),
    {
      heading: 'Phone',
      className: 'min-w-40',
      render: (order) => (
        <>
          <span className="font-medium text-ink-1000">{order.device}</span>
          <span className="block text-xs text-ink-500">{[order.storage, titleCase(order.condition)].filter(Boolean).join(', ')}</span>
        </>
      ),
    },
    { heading: 'Placed', render: (order) => shortDate(order.placedAt), className: 'whitespace-nowrap' },
    { heading: 'Customer posted', render: (order) => <SentBadge answer={order.customerSent || undefined} /> },
    { heading: 'Received', render: (order) => shortDate(order.receivedAt) || 'Not yet', className: 'whitespace-nowrap' },
    { heading: 'Completed', render: (order) => shortDate(order.completedAt) || 'Not yet', className: 'whitespace-nowrap' },
    { heading: 'Price', render: (order) => money(order.amount), right: true },
    ...(showFees ? [{ heading: 'Fees', render: (order: AccountOrder) => money(order.fees), right: true }] : []),
  ];

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <label className="flex items-center gap-3 text-sm font-medium text-ink-800">
          Month
          <select value={current.month} onChange={(event) => setChosen(event.target.value)} className="panel-input pr-8 font-semibold">
            {months.map((option) => (
              <option key={option.month} value={option.month}>
                {monthName(option.month)}
              </option>
            ))}
          </select>
        </label>
        <div className="flex flex-wrap gap-2">
          <CsvButton
            name={`accounts-${current.month}`}
            label={`Download ${monthName(current.month)}`}
            columns={orderColumns(admin, showFees)}
            load={() => orders}
          />
          <CsvButton
            name="accounts-by-month"
            label="Download every month"
            columns={[
              ['Month', (row: RecyclerTotals & { month: string }) => monthName(row.month)],
              ...(admin ? [['Recycler', (row: RecyclerTotals) => row.name] as CsvColumn<RecyclerTotals & { month: string }>] : []),
              ...TOTAL_COLUMNS,
              ...(showFees ? [feeColumn] : []),
            ]}
            load={() =>
              months.flatMap((item) =>
                (item.recyclers || [{ ...item.totals, recyclerId: '', name: '', logo: '' }]).map((row) => ({ ...row, month: item.month })),
              )
            }
          />
        </div>
      </div>

      <div className={`grid gap-4 sm:grid-cols-2 ${showFees ? 'xl:grid-cols-5' : 'xl:grid-cols-4'}`}>
        <StatCard icon={ShoppingBag} label="Orders received" value={totals.ordersReceived} hint="Placed this month" />
        <StatCard icon={Send} label="Customer posted" value={totals.customersSent} hint="Said yes on the tracking page" />
        <StatCard icon={PackageCheck} label="Phones received" value={totals.phonesReceived} hint="Arrived this month" />
        <StatCard icon={Banknote} label="Paid to customers" value={money(totals.paidOut)} hint={`${totals.completed} completed`} />
        {showFees && (
          <StatCard
            icon={PoundSterling}
            label={admin ? 'Fees to charge' : 'Fees'}
            value={money(totals.fees)}
            hint={`${money(perOrder)} an order, ${money(perPhone)} more when it arrives`}
          />
        )}
      </div>

      {admin && (
        <section aria-labelledby="by-recycler">
          <h2 id="by-recycler" className="mb-3 text-lg font-bold text-ink-1000">
            By recycler
          </h2>
          <DataTable
            columns={recyclerColumns}
            rows={current.recyclers || []}
            rowKey={(row) => row.recyclerId}
            empty={`No orders in ${monthName(current.month)} yet.`}
          />
        </section>
      )}

      <section aria-labelledby="month-orders">
        <h2 id="month-orders" className="mb-1 text-lg font-bold text-ink-1000">
          Orders behind these numbers
        </h2>
        <p className="mb-3 text-sm text-ink-600">
          An order is here if it was placed, received or completed in {monthName(current.month)}.
        </p>
        <DataTable
          columns={lineColumns}
          rows={orders}
          rowKey={(order) => order.orderNumber}
          loading={loading}
          error={error}
          onRetry={() => setAttempt(attempt + 1)}
          empty={`No orders in ${monthName(current.month)} yet.`}
        />
      </section>
    </>
  );
}
