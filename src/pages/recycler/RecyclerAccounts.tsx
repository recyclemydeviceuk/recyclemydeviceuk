import { CalendarClock, PoundSterling, Receipt, Wallet } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import Accounts, { AccountMonth } from '../../components/panel/Accounts';
import { ChargeRow, InvoiceSummary, KIND_LABEL } from '../../components/panel/billingTypes';
import DataTable, { Column } from '../../components/panel/DataTable';
import { ChargeBadge, InvoiceBadge } from '../../components/panel/InvoiceParts';
import Loading from '../../components/panel/Loading';
import { useNotice } from '../../components/panel/Notice';
import PanelPage from '../../components/panel/PanelPage';
import ReasonModal from '../../components/panel/ReasonModal';
import StatCard from '../../components/panel/StatCard';
import Tabs from '../../components/panel/Tabs';
import { useLoad } from '../../hooks/useLoad';
import { recyclerAPI } from '../../services/api';
import { errorText, money, monthName, shortDate } from '../../utils/format';

interface Billing {
  terms: { fees: { order: number; received: number }; startsOn: string; dueDays: number };
  totals: { outstanding: number; overdue: number; overdueCount: number; notInvoiced: number };
  thisMonth: { month: string; orders: number; received: number; amount: number; waived: number; openQueries: number };
  months: string[];
  invoices: InvoiceSummary[];
}

type Tab = 'invoices' | 'charges' | 'activity';

/** The first day of the month after this one. */
const nextInvoiceDay = (month: string) => {
  const [year, number] = month.split('-').map(Number);
  return new Date(Date.UTC(number === 12 ? year + 1 : year, number % 12, 1, 12)).toISOString();
};

function Charges({ months, onChanged }: { months: string[]; onChanged: () => void }) {
  const notify = useNotice();
  const [month, setMonth] = useState(months[0]);
  const { data, error, reload } = useLoad<ChargeRow[]>(() => recyclerAPI.billing.charges(month), month);
  const [asking, setAsking] = useState<ChargeRow | null>(null);

  const columns: Column<ChargeRow>[] = [
    { heading: 'Date', render: (charge) => shortDate(charge.at), className: 'whitespace-nowrap' },
    { heading: 'Order', render: (charge) => <span className="font-mono font-semibold text-ink-1000">{charge.orderNumber}</span> },
    {
      heading: 'Phone',
      className: 'min-w-40',
      render: (charge) => (
        <>
          <span className="font-medium text-ink-1000">{charge.device || 'Order removed'}</span>
          {charge.storage && <span className="block text-xs text-ink-500">{charge.storage}</span>}
        </>
      ),
    },
    { heading: 'Fee', render: (charge) => KIND_LABEL[charge.kind], className: 'whitespace-nowrap' },
    { heading: 'Amount', render: (charge) => money(charge.amount), right: true },
    {
      heading: 'Status',
      className: 'min-w-40',
      render: (charge) => (
        <>
          <ChargeBadge charge={charge} />
          {charge.query && charge.query.status !== 'open' && (
            <span className="mt-1 block text-xs text-ink-600">
              {charge.query.status === 'accepted' ? 'Taken off: ' : 'Kept: '}
              {charge.query.answer}
            </span>
          )}
          {!charge.query && charge.waived && <span className="mt-1 block text-xs text-ink-600">{charge.waived.reason}</span>}
          {charge.state !== 'waived' && !charge.query && (
            <button type="button" onClick={() => setAsking(charge)} className="panel-link mt-1 block whitespace-nowrap text-xs">
              Ask about this
            </button>
          )}
        </>
      ),
    },
  ];

  return (
    <section className="space-y-4">
      <label className="flex items-center gap-3 text-sm font-medium text-ink-800">
        Month
        <select value={month} onChange={(event) => setMonth(event.target.value)} className="panel-input pr-8 font-semibold">
          {months.map((option) => (
            <option key={option} value={option}>
              {monthName(option)}
            </option>
          ))}
        </select>
      </label>
      <DataTable
        columns={columns}
        rows={data || []}
        rowKey={(charge) => charge.id}
        loading={!data && !error}
        error={error}
        onRetry={reload}
        empty={`No charges in ${monthName(month)}.`}
      />
      {asking && (
        <ReasonModal
          title={`Ask about order ${asking.orderNumber}`}
          label="Why does this charge look wrong?"
          placeholder="For example: a test order, the same customer ordered twice, or the phone never arrived"
          intro={`${KIND_LABEL[asking.kind]} of ${money(asking.amount)}. We’ll look at it and take it off if it shouldn’t be there.`}
          confirmLabel="Send"
          onClose={() => setAsking(null)}
          onSubmit={async (reason) => {
            try {
              await recyclerAPI.billing.query(asking.id, reason);
              notify('Sent. We’ll look at it before your invoice.');
              setAsking(null);
              reload();
              onChanged();
            } catch (failure) {
              notify(errorText(failure), 'error');
              throw failure;
            }
          }}
        />
      )}
    </section>
  );
}

export default function RecyclerAccounts() {
  const { data, error, reload } = useLoad<Billing>(recyclerAPI.billing.get);
  const activity = useLoad<{ months: AccountMonth[] }>(recyclerAPI.accounts.getMonths);
  const [tab, setTab] = useState<Tab>('invoices');

  if (!data) {
    return (
      <PanelPage title="Accounts">
        <Loading error={error} onRetry={reload} />
      </PanelPage>
    );
  }

  const { terms, totals, thisMonth, invoices } = data;
  const starts = new Date(terms.startsOn) > new Date();

  const invoiceColumns: Column<InvoiceSummary>[] = [
    {
      heading: 'Invoice',
      className: 'whitespace-nowrap',
      render: (invoice) => (
        <Link to={`/recycler/accounts/invoices/${invoice.id}`} className="panel-link font-mono">
          {invoice.number}
        </Link>
      ),
    },
    {
      heading: 'For',
      className: 'whitespace-nowrap',
      render: (invoice) => (
        <>
          {monthName(invoice.month)}
          <span className="block text-xs text-ink-500">Due {shortDate(invoice.dueAt)}</span>
        </>
      ),
    },
    { heading: 'Total', render: (invoice) => money(invoice.total), right: true },
    { heading: 'Left to pay', render: (invoice) => <span className="font-semibold text-ink-1000">{money(invoice.balance)}</span>, right: true },
    {
      heading: 'Status',
      render: (invoice) => (
        <span className="flex flex-wrap gap-1">
          <InvoiceBadge status={invoice.status} />
          {invoice.recyclerSaysPaid && invoice.balance > 0 && <span className="text-xs text-ink-500">You said paid</span>}
        </span>
      ),
    },
  ];

  return (
    <PanelPage title="Accounts" subtitle="What you owe for the orders you get through Recycle My Device">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          icon={Wallet}
          label="To pay"
          value={money(totals.outstanding)}
          hint={totals.overdue > 0 ? `${money(totals.overdue)} is overdue` : 'Nothing overdue'}
        />
        <StatCard
          icon={Receipt}
          label={`${monthName(thisMonth.month)} so far`}
          value={money(thisMonth.amount)}
          hint={`${thisMonth.orders} order${thisMonth.orders === 1 ? '' : 's'}, ${thisMonth.received} phone${thisMonth.received === 1 ? '' : 's'} received`}
        />
        <StatCard icon={CalendarClock} label="Next invoice" value={shortDate(nextInvoiceDay(thisMonth.month))} hint={`For ${monthName(thisMonth.month)}`} />
        <StatCard icon={PoundSterling} label="Your fees" value={`${money(terms.fees.order)} + ${money(terms.fees.received)}`} hint="An order, then when the phone arrives" />
      </div>

      <section className="card p-5 sm:p-6">
        <h2 className="font-bold text-ink-1000">How billing works</h2>
        <ul className="mt-3 grid gap-2 text-sm text-ink-700 sm:grid-cols-2">
          {[
            `${money(terms.fees.order)} for every order a customer places with you.`,
            `${money(terms.fees.received)} more when the phone reaches you.`,
            `At the start of each month we invoice you for the month before. Pay within ${terms.dueDays} days.`,
            'If a charge looks wrong, for example a test or a duplicate order, ask us about it before you pay.',
          ].map((line) => (
            <li key={line} className="flex gap-2">
              <span aria-hidden="true" className="mt-1.5 h-1.5 w-1.5 flex-shrink-0 rounded-full bg-brand" />
              {line}
            </li>
          ))}
        </ul>
        {starts && (
          <p className="mt-4 rounded-xl bg-brand-50 px-4 py-3 text-sm font-medium text-brand-800">
            Billing starts on {shortDate(terms.startsOn)}. Orders and phones before then are free.
          </p>
        )}
      </section>

      <Tabs
        label="Accounts"
        value={tab}
        onChange={setTab}
        tabs={[
          { id: 'invoices', label: 'Invoices', count: invoices.filter((invoice) => invoice.balance > 0).length },
          { id: 'charges', label: 'Charges', count: thisMonth.openQueries },
          { id: 'activity', label: 'Orders by month' },
        ]}
      />

      {tab === 'invoices' && (
        <DataTable
          columns={invoiceColumns}
          rows={invoices}
          rowKey={(invoice) => invoice.id}
          empty="No invoices yet. Your first one comes at the start of the month after you get an order."
        />
      )}
      {tab === 'charges' && <Charges months={data.months} onChanged={reload} />}
      {tab === 'activity' &&
        (activity.data ? (
          <Accounts showFees={false} months={activity.data.months} loadOrders={recyclerAPI.accounts.getMonth} />
        ) : (
          <Loading error={activity.error} onRetry={activity.reload} />
        ))}
    </PanelPage>
  );
}
