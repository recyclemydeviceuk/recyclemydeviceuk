import { AlertCircle, Banknote, HelpCircle, Loader2, Wallet } from 'lucide-react';
import { FormEvent, ReactNode, useState } from 'react';
import { Link } from 'react-router-dom';
import Accounts, { AccountMonth } from '../../components/panel/Accounts';
import { BillingTerms, ChargeRow, InvoiceSummary, KIND_LABEL, MonthOverview } from '../../components/panel/billingTypes';
import DataTable, { Column } from '../../components/panel/DataTable';
import Field from '../../components/panel/Field';
import { ChargeBadge, InvoiceBadge } from '../../components/panel/InvoiceParts';
import Loading from '../../components/panel/Loading';
import { ConfirmModal } from '../../components/panel/Modal';
import { useNotice } from '../../components/panel/Notice';
import PanelPage from '../../components/panel/PanelPage';
import ReasonModal from '../../components/panel/ReasonModal';
import StatCard from '../../components/panel/StatCard';
import Tabs from '../../components/panel/Tabs';
import { useLoad } from '../../hooks/useLoad';
import { adminAPI } from '../../services/api';
import { errorText, money, monthName, shortDate } from '../../utils/format';

interface Billing {
  settings: BillingTerms;
  totals: { outstanding: number; overdue: number; overdueCount: number; collectedThisMonth: number; openQueries: number; saysPaid: number };
  months: MonthOverview[];
  invoices: InvoiceSummary[];
  recyclers: { id: string; name: string }[];
}

type Tab = 'invoices' | 'charges' | 'activity' | 'settings';

/** Months that have ended and still have charges to invoice. */
function ReadyToInvoice({ months, onIssued }: { months: MonthOverview[]; onIssued: () => void }) {
  const notify = useNotice();
  const [issuing, setIssuing] = useState<MonthOverview | null>(null);
  const [busy, setBusy] = useState(false);
  const ready = months.filter((month) => month.finished && month.notInvoiced > 0);
  if (!ready.length) return null;

  const issue = async () => {
    if (!issuing) return;
    setBusy(true);
    try {
      const { data } = (await adminAPI.billing.issue(issuing.month)) as { data?: { issued: number; total: number } };
      notify(`${data?.issued || 0} invoice${data?.issued === 1 ? '' : 's'} sent, ${money(data?.total)} in all`);
      setIssuing(null);
      onIssued();
    } catch (failure) {
      notify(errorText(failure), 'error');
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="card divide-y divide-ink-200">
      {ready.map((month) => (
        <div key={month.month} className="flex flex-wrap items-center justify-between gap-4 p-5">
          <div>
            <p className="font-bold text-ink-1000">{monthName(month.month)} is ready to invoice</p>
            <p className="text-sm text-ink-600">
              {money(month.notInvoiced)} from {month.notInvoicedRecyclers} recycler{month.notInvoicedRecyclers === 1 ? '' : 's'}
              {month.openQueries > 0 && (
                <span className="ml-2 inline-flex items-center gap-1 font-medium text-red-700">
                  <AlertCircle aria-hidden="true" className="h-4 w-4" />
                  {month.openQueries} question{month.openQueries === 1 ? '' : 's'} to answer first
                </span>
              )}
            </p>
          </div>
          <button type="button" onClick={() => setIssuing(month)} className="panel-btn panel-btn-primary">
            Send invoices
          </button>
        </div>
      ))}
      {issuing && (
        <ConfirmModal title={`Invoice ${monthName(issuing.month)}?`} confirmLabel="Send invoices" busy={busy} onClose={() => setIssuing(null)} onConfirm={issue}>
          Each recycler with charges in {monthName(issuing.month)} gets an invoice by email, {money(issuing.notInvoiced)} in all. Once sent, a charge can
          only be taken off by voiding its invoice.
          {issuing.openQueries > 0 && (
            <strong className="mt-3 block text-red-700">
              {issuing.openQueries} charge{issuing.openQueries === 1 ? ' has' : 's have'} a question from the recycler. Answer {issuing.openQueries === 1 ? 'it' : 'them'} in Charges first.
            </strong>
          )}
        </ConfirmModal>
      )}
    </section>
  );
}

function Invoices({ invoices, recyclers }: { invoices: InvoiceSummary[]; recyclers: Billing['recyclers'] }) {
  const [status, setStatus] = useState('');
  const [recycler, setRecycler] = useState('');
  const rows = invoices.filter(
    (invoice) =>
      (!recycler || invoice.recyclerId === recycler) &&
      (!status || (status === 'open' ? invoice.balance > 0 && invoice.status !== 'void' : invoice.status === status)),
  );
  const columns: Column<InvoiceSummary>[] = [
    {
      heading: 'Invoice',
      className: 'whitespace-nowrap',
      render: (invoice) => (
        <Link to={`/panel/accounts/invoices/${invoice.id}`} className="panel-link font-mono">
          {invoice.number}
        </Link>
      ),
    },
    { heading: 'Recycler', render: (invoice) => <span className="font-medium text-ink-1000">{invoice.recycler}</span>, className: 'min-w-32' },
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
        <span className="flex flex-wrap items-center gap-1">
          <InvoiceBadge status={invoice.status} />
          {invoice.recyclerSaysPaid && invoice.balance > 0 && invoice.status !== 'void' && <span className="text-xs font-medium text-brand-700">Says paid</span>}
        </span>
      ),
    },
  ];
  return (
    <section className="space-y-4">
      <div className="flex flex-wrap gap-3">
        <select aria-label="Status" value={status} onChange={(event) => setStatus(event.target.value)} className="panel-input pr-8">
          <option value="">Every invoice</option>
          <option value="open">Not paid yet</option>
          <option value="overdue">Overdue</option>
          <option value="paid">Paid</option>
          <option value="void">Void</option>
        </select>
        <select aria-label="Recycler" value={recycler} onChange={(event) => setRecycler(event.target.value)} className="panel-input pr-8">
          <option value="">Every recycler</option>
          {recyclers.map(({ id, name }) => (
            <option key={id} value={id}>
              {name}
            </option>
          ))}
        </select>
      </div>
      <DataTable columns={columns} rows={rows} rowKey={(invoice) => invoice.id} empty="No invoices here yet. When a month ends, send its invoices from the top of this page." />
    </section>
  );
}

function Charges({ months, recyclers, onChanged }: { months: MonthOverview[]; recyclers: Billing['recyclers']; onChanged: () => void }) {
  const notify = useNotice();
  const [month, setMonth] = useState(months[0]?.month || '');
  const [recycler, setRecycler] = useState('');
  const [questions, setQuestions] = useState(false);
  const key = `${month}|${recycler}|${questions}`;
  const { data, error, reload } = useLoad<ChargeRow[]>(
    () => adminAPI.billing.charges(questions ? { queries: 1, recyclerId: recycler || undefined } : { month, recyclerId: recycler || undefined }),
    key,
  );
  const [acting, setActing] = useState<{ charge: ChargeRow; action: 'waive' | 'decline' | 'restore' } | null>(null);
  const [busy, setBusy] = useState(false);

  const act = async (work: () => Promise<unknown>, done: string) => {
    setBusy(true);
    try {
      await work();
      notify(done);
      setActing(null);
      reload();
      onChanged();
    } catch (failure) {
      notify(errorText(failure), 'error');
      throw failure;
    } finally {
      setBusy(false);
    }
  };

  const columns: Column<ChargeRow>[] = [
    {
      heading: 'Order',
      className: 'min-w-40',
      render: (charge) => (
        <>
          <span className="font-mono font-semibold text-ink-1000">{charge.orderNumber}</span>
          <span className="block text-xs text-ink-500">
            {shortDate(charge.at)} · {[charge.device, charge.storage].filter(Boolean).join(', ') || 'Order removed'}
          </span>
        </>
      ),
    },
    { heading: 'Recycler', render: (charge) => charge.recycler, className: 'min-w-28' },
    {
      heading: 'Fee',
      right: true,
      className: 'whitespace-nowrap',
      render: (charge) => (
        <>
          <span className="font-medium text-ink-1000">{money(charge.amount)}</span>
          <span className="block text-xs text-ink-500">{KIND_LABEL[charge.kind]}</span>
        </>
      ),
    },
    {
      heading: 'Status',
      className: 'min-w-48',
      render: (charge) => (
        <>
          <ChargeBadge charge={charge} />
          {charge.query && (
            <span className="mt-1 block text-xs text-ink-700">
              <strong>Recycler asked:</strong> {charge.query.reason}
              {charge.query.answer && (
                <span className="block text-ink-500">
                  {charge.query.status === 'accepted' ? 'Taken off' : 'Kept'}: {charge.query.answer}
                </span>
              )}
            </span>
          )}
          {!charge.query && charge.waived && <span className="mt-1 block text-xs text-ink-500">{charge.waived.reason}</span>}
          <span className="mt-1.5 flex flex-wrap gap-x-3 gap-y-1 whitespace-nowrap text-xs">
          {charge.state === 'due' && (
            <button type="button" onClick={() => setActing({ charge, action: 'waive' })} className="panel-link">
              Take off
            </button>
          )}
          {charge.query?.status === 'open' && (
            <button type="button" onClick={() => setActing({ charge, action: 'decline' })} className="panel-link">
              Keep it
            </button>
          )}
          {charge.state === 'waived' && (
            <button type="button" onClick={() => setActing({ charge, action: 'restore' })} className="panel-link">
              Put back
            </button>
          )}
          </span>
        </>
      ),
    },
  ];

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <select aria-label="Month" value={month} disabled={questions} onChange={(event) => setMonth(event.target.value)} className="panel-input pr-8 font-semibold">
          {months.map((option) => (
            <option key={option.month} value={option.month}>
              {monthName(option.month)}
            </option>
          ))}
        </select>
        <select aria-label="Recycler" value={recycler} onChange={(event) => setRecycler(event.target.value)} className="panel-input pr-8">
          <option value="">Every recycler</option>
          {recyclers.map(({ id, name }) => (
            <option key={id} value={id}>
              {name}
            </option>
          ))}
        </select>
        <label className="flex cursor-pointer items-center gap-2 text-sm font-medium text-ink-800">
          <input type="checkbox" checked={questions} onChange={(event) => setQuestions(event.target.checked)} className="h-4 w-4 accent-brand" />
          Only charges recyclers asked about
        </label>
      </div>
      <DataTable
        columns={columns}
        rows={data || []}
        rowKey={(charge) => charge.id}
        loading={!data && !error}
        error={error}
        onRetry={reload}
        empty={questions ? 'No recycler has asked about a charge.' : `No charges in ${monthName(month)}.`}
      />
      {acting?.action === 'waive' && (
        <ReasonModal
          title={`Take off ${money(acting.charge.amount)}?`}
          label="Why?"
          placeholder="For example: a test order, or the same customer ordered twice"
          intro={`${KIND_LABEL[acting.charge.kind]} for order ${acting.charge.orderNumber}, ${acting.charge.recycler}.${acting.charge.query?.status === 'open' ? ' The recycler sees this as your answer.' : ''}`}
          confirmLabel="Take it off"
          onClose={() => setActing(null)}
          onSubmit={(reason) => act(() => adminAPI.billing.waive(acting.charge.id, reason), 'Charge taken off')}
        />
      )}
      {acting?.action === 'decline' && (
        <ReasonModal
          title="Keep this charge?"
          label="Tell the recycler why"
          placeholder="For example: the customer confirmed they posted the phone"
          intro={`${acting.charge.recycler} asked: “${acting.charge.query?.reason}”`}
          confirmLabel="Keep the charge"
          onClose={() => setActing(null)}
          onSubmit={(answer) => act(() => adminAPI.billing.decline(acting.charge.id, answer), 'Answer sent')}
        />
      )}
      {acting?.action === 'restore' && (
        <ConfirmModal
          title="Put this charge back?"
          confirmLabel="Put back"
          busy={busy}
          onClose={() => setActing(null)}
          onConfirm={() => act(() => adminAPI.billing.restore(acting.charge.id), 'Charge put back').catch(() => undefined)}
        >
          {money(acting.charge.amount)} for order {acting.charge.orderNumber} goes back on {acting.charge.recycler}’s next invoice.
        </ConfirmModal>
      )}
    </section>
  );
}

function SettingsForm({ settings, onSaved }: { settings: BillingTerms; onSaved: () => void }) {
  const notify = useNotice();
  const [form, setForm] = useState({
    order: String(settings.fees.order),
    received: String(settings.fees.received),
    startsOn: settings.startsOn.slice(0, 10),
    dueDays: String(settings.dueDays),
    vatRate: String(settings.vatRate || 0),
    name: settings.business.name || '',
    address: settings.business.address || '',
    email: settings.business.email || '',
    companyNumber: settings.business.companyNumber || '',
    vatNumber: settings.business.vatNumber || '',
    accountName: settings.payTo?.accountName || '',
    bankName: settings.payTo?.bankName || '',
    sortCode: settings.payTo?.sortCode || '',
    accountNumber: settings.payTo?.accountNumber || '',
    note: settings.payTo?.note || '',
  });
  const [saving, setSaving] = useState(false);
  type Key = keyof typeof form;
  const set = (key: Key) => (event: { target: { value: string } }) => setForm({ ...form, [key]: event.target.value });
  const input = (key: Key, props: Record<string, unknown> = {}) => <input value={form[key]} onChange={set(key)} className="panel-input w-full" {...props} />;

  const save = async (event: FormEvent) => {
    event.preventDefault();
    setSaving(true);
    try {
      await adminAPI.billing.saveSettings({
        fees: { order: Number(form.order), received: Number(form.received) },
        billing: {
          startsOn: form.startsOn,
          dueDays: Number(form.dueDays),
          vatRate: Number(form.vatRate),
          business: { name: form.name, address: form.address, email: form.email, companyNumber: form.companyNumber, vatNumber: form.vatNumber },
          payTo: { accountName: form.accountName, bankName: form.bankName, sortCode: form.sortCode, accountNumber: form.accountNumber, note: form.note },
        },
      });
      notify('Billing settings saved');
      onSaved();
    } catch (failure) {
      notify(errorText(failure), 'error');
    } finally {
      setSaving(false);
    }
  };

  const pounds = (key: Key) => (
    <span className="relative block">
      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-ink-500">£</span>
      {input(key, { type: 'number', min: 0, max: 1000, step: 0.01, required: true, className: 'panel-input w-full pl-7' })}
    </span>
  );
  const group = (title: string, hint: string, children: ReactNode) => (
    <section className="card p-5 sm:p-6">
      <h2 className="text-lg font-bold text-ink-1000">{title}</h2>
      <p className="mt-1 text-sm text-ink-600">{hint}</p>
      <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{children}</div>
    </section>
  );

  return (
    <form onSubmit={save} className="space-y-6">
      {group(
        'Fees',
        'What recyclers pay. A change applies from this month on; earlier months keep the fees they had.',
        <>
          <Field label="For every order">{pounds('order')}</Field>
          <Field label="More when the phone arrives">{pounds('received')}</Field>
          <Field label="Charge from" hint="Orders and phones before this day are free">
            {input('startsOn', { type: 'date', required: true })}
          </Field>
          <Field label="Invoices due within" hint="Days after the invoice is sent">
            {input('dueDays', { type: 'number', min: 1, max: 90, required: true })}
          </Field>
          <Field label="VAT" hint="Leave at 0 until the business is VAT registered">
            <span className="relative block">
              {input('vatRate', { type: 'number', min: 0, max: 50, step: 0.5, className: 'panel-input w-full pr-8' })}
              <span className="absolute right-3 top-1/2 -translate-y-1/2 text-sm text-ink-500">%</span>
            </span>
          </Field>
        </>,
      )}
      {group(
        'Our details on invoices',
        'Printed at the top of every invoice. Invoices already sent keep the details they had.',
        <>
          <Field label="Business name">{input('name', { required: true, maxLength: 120 })}</Field>
          <Field label="Email for billing questions">{input('email', { type: 'email', maxLength: 120 })}</Field>
          <Field label="Company number" optional>
            {input('companyNumber', { maxLength: 20 })}
          </Field>
          <Field label="Address" className="sm:col-span-2" optional>
            <textarea rows={2} value={form.address} onChange={set('address')} maxLength={300} className="panel-input w-full" />
          </Field>
          <Field label="VAT number" optional>
            {input('vatNumber', { maxLength: 20 })}
          </Field>
        </>,
      )}
      {group(
        'Where recyclers pay',
        'Shown on every invoice and in the invoice email. Until these are filled in, invoices say the bank details will follow by email.',
        <>
          <Field label="Account name">{input('accountName', { maxLength: 120 })}</Field>
          <Field label="Bank">{input('bankName', { maxLength: 120 })}</Field>
          <Field label="Sort code">{input('sortCode', { inputMode: 'numeric', maxLength: 8, placeholder: '00-00-00' })}</Field>
          <Field label="Account number">{input('accountNumber', { inputMode: 'numeric', maxLength: 8 })}</Field>
          <Field label="Note on invoices" className="sm:col-span-2" optional>
            {input('note', { maxLength: 300, placeholder: 'For example: please email remittance advice to accounts@…' })}
          </Field>
        </>,
      )}
      <div className="flex justify-end">
        <button type="submit" disabled={saving} className="panel-btn panel-btn-primary">
          {saving && <Loader2 aria-hidden="true" className="h-4 w-4 animate-spin" />}
          Save billing settings
        </button>
      </div>
    </form>
  );
}

export default function AdminAccounts() {
  const { data, error, reload } = useLoad<Billing>(adminAPI.billing.get);
  const activity = useLoad<{ months: AccountMonth[] }>(adminAPI.accounts.getMonths);
  const [tab, setTab] = useState<Tab>('invoices');

  if (!data) {
    return (
      <PanelPage title="Accounts">
        <Loading error={error} onRetry={reload} />
      </PanelPage>
    );
  }
  const { totals, settings } = data;
  const thisMonth = data.months[0];

  return (
    <PanelPage
      title="Accounts"
      subtitle={`Recyclers pay ${money(settings.fees.order)} for every order and ${money(settings.fees.received)} more when the phone arrives`}
    >
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard icon={Wallet} label="Owed to us" value={money(totals.outstanding)} hint={totals.saysPaid ? `${totals.saysPaid} recycler${totals.saysPaid === 1 ? ' says' : 's say'} they paid` : 'On invoices sent'} />
        <StatCard icon={AlertCircle} label="Overdue" value={money(totals.overdue)} hint={`${totals.overdueCount} invoice${totals.overdueCount === 1 ? '' : 's'}`} />
        <StatCard icon={Banknote} label="Received this month" value={money(totals.collectedThisMonth)} hint={thisMonth ? `${money(thisMonth.amount)} charged so far in ${monthName(thisMonth.month)}` : ''} />
        <StatCard icon={HelpCircle} label="Questions" value={totals.openQueries} hint="Charges recyclers asked about" />
      </div>

      {new Date(settings.startsOn) > new Date() && (
        <p className="rounded-2xl bg-brand-50 px-4 py-3 text-sm font-medium text-brand-800">
          Billing starts on {shortDate(settings.startsOn)}. Change the date in Settings.
        </p>
      )}

      <ReadyToInvoice months={data.months} onIssued={reload} />

      <Tabs
        label="Accounts"
        value={tab}
        onChange={setTab}
        tabs={[
          { id: 'invoices', label: 'Invoices', count: totals.saysPaid },
          { id: 'charges', label: 'Charges', count: totals.openQueries },
          { id: 'activity', label: 'Orders by month' },
          { id: 'settings', label: 'Settings' },
        ]}
      />

      {tab === 'invoices' && <Invoices invoices={data.invoices} recyclers={data.recyclers} />}
      {tab === 'charges' && <Charges months={data.months} recyclers={data.recyclers} onChanged={reload} />}
      {tab === 'activity' &&
        (activity.data ? (
          <Accounts admin showFees={false} months={activity.data.months} loadOrders={adminAPI.accounts.getMonth} />
        ) : (
          <Loading error={activity.error} onRetry={activity.reload} />
        ))}
      {tab === 'settings' && <SettingsForm settings={settings} onSaved={reload} />}
    </PanelPage>
  );
}
