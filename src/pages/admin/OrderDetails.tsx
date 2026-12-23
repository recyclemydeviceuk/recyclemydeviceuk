import { Loader2, Mail, Phone } from 'lucide-react';
import { FormEvent, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import Badge, { SentBadge, statusTone } from '../../components/panel/Badge';
import Field from '../../components/panel/Field';
import Loading from '../../components/panel/Loading';
import { useNotice } from '../../components/panel/Notice';
import PanelPage from '../../components/panel/PanelPage';
import { useLoad } from '../../hooks/useLoad';
import { adminAPI } from '../../services/api';
import { remindersText } from '../../components/recycler/orders';
import { offerFacts, PayPeriod } from '../../data/offer';
import { ACTION_REQUIRED, emailsCustomer, REVALUED, StatusOption } from '../../data/orderStatuses';
import { dateTime, errorText, money, titleCase } from '../../utils/format';

interface Option {
  _id: string;
  name: string;
}

interface OrderDetail {
  _id: string;
  orderNumber: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  address?: string;
  city?: string;
  postcode?: string;
  deviceId?: Option | null;
  deviceName?: string;
  recyclerId?: { _id: string; companyName: string } | null;
  recyclerName?: string;
  deviceCondition: string;
  storage?: string;
  postageOption?: string;
  amount: number;
  status: string;
  paymentStatus: string;
  customerSent?: { answer?: 'yes' | 'no'; answeredAt?: string };
  trackingNumber?: string;
  reminders?: { day: number; sentAt: string }[];
  statusHistory?: { status: string; at: string; by?: string }[];
  notes?: { _id: string; text: string; createdAt: string }[];
  createdAt: string;
  receivedAt?: string;
  completedAt?: string;
  termsAccepted?: { version: number; at: string };
  offerTerms?: { payPeriod?: PayPeriod; priceHeldDays?: number; returnFee?: number; conditionMeaning?: string };
  counterOffer?: { originalPrice: number; amendedPrice: number; reason?: string; status: string; createdAt: string; respondedAt?: string } | null;
}

/** The fields an admin can correct. */
const toForm = (order: OrderDetail) => ({
  customerName: order.customerName || '',
  customerEmail: order.customerEmail || '',
  customerPhone: order.customerPhone || '',
  address: order.address || '',
  city: order.city || '',
  postcode: order.postcode || '',
  deviceId: order.deviceId?._id || '',
  recyclerId: order.recyclerId?._id || '',
  deviceCondition: order.deviceCondition || '',
  storage: order.storage || '',
  postageOption: order.postageOption || 'print_label',
  amount: String(order.amount),
  trackingNumber: order.trackingNumber || '',
});

type Form = ReturnType<typeof toForm>;

const WHO: Record<string, string> = { customer: 'the customer', recycler: 'the recycler', admin: 'an admin', system: 'the website' };

export default function OrderDetails() {
  const { id = '' } = useParams<{ id: string }>();
  const notify = useNotice();
  const { data: order, error, reload } = useLoad<OrderDetail>(() => adminAPI.orders.getById(id), id);
  const { data: statuses } = useLoad<StatusOption[]>(() => adminAPI.utilities.list('order-statuses'));
  const { data: recyclers } = useLoad<{ _id: string; companyName: string }[]>(() => adminAPI.recyclers.getAll({ limit: 500 }));
  const { data: devices } = useLoad<Option[]>(() => adminAPI.devices.getAll({ limit: 1000 }));
  const { data: conditions } = useLoad<Option[]>(() => adminAPI.utilities.list('conditions'));
  const { data: sizes } = useLoad<Option[]>(() => adminAPI.utilities.list('storage-options'));
  const [form, setForm] = useState<Form | null>(null);
  const [status, setStatus] = useState('');
  const [message, setMessage] = useState('');
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState('');

  useEffect(() => {
    if (!order) return;
    setForm(toForm(order));
    setStatus(order.status);
    setMessage('');
  }, [order]);

  const back = { to: '/panel/orders', label: 'All orders' };
  if (!order || !form) {
    return (
      <PanelPage title="Order" back={back}>
        <Loading error={error} onRetry={reload} />
      </PanelPage>
    );
  }

  const statusLabel = (name: string) => statuses?.find((option) => option.name === name)?.label || titleCase(name.replace(/_/g, ' '));
  const run = async (name: string, work: () => Promise<unknown>, done: string) => {
    setBusy(name);
    try {
      await work();
      notify(done);
      await reload();
    } catch (failure) {
      notify(errorText(failure), 'error');
    } finally {
      setBusy('');
    }
  };

  const before = toForm(order);
  const changes = Object.fromEntries(Object.entries(form).filter(([key, value]) => value !== before[key as keyof Form]));
  const changed = Object.keys(changes).length > 0;

  const save = (event: FormEvent) => {
    event.preventDefault();
    run(
      'save',
      () => adminAPI.orders.update(id, { ...changes, ...(changes.amount !== undefined && { amount: Number(changes.amount) }) }),
      'Order saved',
    );
  };

  const addNote = (event: FormEvent) => {
    event.preventDefault();
    run('note', () => adminAPI.orders.update(id, { note: note.trim() }), 'Note added').then(() => setNote(''));
  };

  const set = (key: keyof Form) => (event: { target: { value: string } }) => setForm({ ...form, [key]: event.target.value });
  const input = (key: keyof Form, props: React.InputHTMLAttributes<HTMLInputElement> = {}) => (
    <input value={form[key]} onChange={set(key)} className="panel-input w-full" {...props} />
  );
  // The saved value stays in the list even if it has since been removed from Utilities
  const choice = (key: keyof Form, options: { value: string; label: string }[], current: string) => (
    <select value={form[key]} onChange={set(key)} className="panel-input w-full">
      {!options.some(({ value }) => value === before[key]) && <option value={before[key]}>{current || 'Not set'}</option>}
      {options.map(({ value, label }) => (
        <option key={value} value={value}>
          {label}
        </option>
      ))}
    </select>
  );
  const named = (options: Option[] | null) => (options || []).map(({ name }) => ({ value: name, label: name }));
  const offer = order.counterOffer;

  return (
    <PanelPage
      title={`Order ${order.orderNumber}`}
      subtitle={`Placed ${dateTime(order.createdAt)}`}
      back={back}
      actions={
        <>
          <Badge tone={statusTone(order.status)}>{statusLabel(order.status)}</Badge>
          <Badge tone={statusTone(order.paymentStatus)}>Payment: {titleCase(order.paymentStatus)}</Badge>
        </>
      }
    >
      <div className="grid gap-6 lg:grid-cols-[1.6fr,1fr] lg:items-start">
        <form onSubmit={save} className="card space-y-8 p-5 sm:p-6">
          <section>
            <h2 className="text-lg font-bold text-ink-1000">Phone and price</h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <Field label="Phone" className="sm:col-span-2">
                {choice('deviceId', (devices || []).map(({ _id, name }) => ({ value: _id, label: name })), order.deviceId?.name || order.deviceName || '')}
              </Field>
              <Field label="Storage">{choice('storage', named(sizes), order.storage || '')}</Field>
              <Field label="Condition">
                {choice(
                  'deviceCondition',
                  (conditions || []).map(({ name }) => ({ value: name.toLowerCase(), label: name })),
                  titleCase(order.deviceCondition),
                )}
              </Field>
              <Field label="Price (£)">{input('amount', { type: 'number', min: 0, step: '0.01', required: true })}</Field>
              <Field label="Recycler">
                {choice(
                  'recyclerId',
                  (recyclers || []).map(({ _id, companyName }) => ({ value: _id, label: companyName })),
                  order.recyclerId?.companyName || order.recyclerName || '',
                )}
              </Field>
              <Field label="Postage">
                <select value={form.postageOption} onChange={set('postageOption')} className="panel-input w-full">
                  <option value="print_label">Customer prints a label</option>
                  <option value="send_pack">Pack sent to the customer</option>
                </select>
              </Field>
              <Field label="Postage tracking number" optional className="sm:col-span-2">
                {input('trackingNumber', { maxLength: 40 })}
              </Field>
            </div>
          </section>

          <section>
            <h2 className="text-lg font-bold text-ink-1000">Customer</h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <Field label="Name">{input('customerName', { required: true })}</Field>
              <Field label="Phone number">{input('customerPhone', { required: true, type: 'tel' })}</Field>
              <Field label="Email" className="sm:col-span-2">
                {input('customerEmail', { required: true, type: 'email' })}
              </Field>
              <Field label="Address" className="sm:col-span-2">
                {input('address')}
              </Field>
              <Field label="Town or city">{input('city')}</Field>
              <Field label="Postcode">{input('postcode')}</Field>
            </div>
            <div className="mt-4 flex flex-wrap gap-2">
              <a href={`mailto:${order.customerEmail}`} className="panel-btn panel-btn-outline">
                <Mail aria-hidden="true" className="h-4 w-4" /> Email
              </a>
              <a href={`tel:${order.customerPhone}`} className="panel-btn panel-btn-outline">
                <Phone aria-hidden="true" className="h-4 w-4" /> Call
              </a>
            </div>
          </section>

          <div className="flex flex-wrap gap-2 border-t border-ink-200 pt-5">
            <button type="submit" disabled={!changed || busy !== ''} className="panel-btn panel-btn-primary">
              {busy === 'save' && <Loader2 aria-hidden="true" className="h-4 w-4 animate-spin" />}
              Save changes
            </button>
            {changed && (
              <button type="button" onClick={() => setForm(before)} className="panel-btn panel-btn-outline">
                Undo
              </button>
            )}
          </div>
        </form>

        <div className="space-y-6">
          <section className="card p-5 sm:p-6">
            <h2 className="text-lg font-bold text-ink-1000">Status</h2>
            <p className="mt-1 text-sm text-ink-600">
              {status === order.status
                ? 'The customer gets an email at most steps.'
                : status === REVALUED
                  ? 'This only changes the label. To send a new price, the recycler presses “Change the price” in its own panel.'
                  : emailsCustomer(statuses, status)
                    ? 'The customer gets an email about this one.'
                    : 'The customer isn’t emailed about this one.'}
            </p>
            {status !== order.status && emailsCustomer(statuses, status) && (
              <Field label={status === ACTION_REQUIRED ? 'What the customer needs to do' : 'Message to the customer'} optional={status !== ACTION_REQUIRED} className="mt-4">
                <textarea value={message} onChange={(event) => setMessage(event.target.value)} rows={2} maxLength={500} className="panel-input w-full" />
              </Field>
            )}
            <div className="mt-4 flex gap-2">
              <select aria-label="Status" value={status} onChange={(event) => setStatus(event.target.value)} className="panel-input min-w-0 flex-1">
                {statuses?.map((option) => (
                  <option key={option._id} value={option.name}>
                    {option.label}
                  </option>
                ))}
              </select>
              <button
                type="button"
                disabled={status === order.status || busy !== '' || (status === ACTION_REQUIRED && !message.trim())}
                onClick={() => run('status', () => adminAPI.orders.updateStatus(id, status, message.trim() || undefined), 'Status changed')}
                className="panel-btn panel-btn-primary"
              >
                {busy === 'status' && <Loader2 aria-hidden="true" className="h-4 w-4 animate-spin" />}
                Update
              </button>
            </div>

            <div className="mt-5 flex items-center justify-between gap-3 border-t border-ink-200 pt-4 text-sm">
              <span className="text-ink-600">Has the customer posted it?</span>
              <SentBadge answer={order.customerSent?.answer} />
            </div>
            {order.customerSent?.answeredAt && <p className="mt-1 text-right text-xs text-ink-500">{dateTime(order.customerSent.answeredAt)}</p>}
            {Boolean(order.reminders?.length) && <p className="mt-1 text-xs text-ink-500">Reminders emailed: {remindersText(order.reminders)}</p>}
            <Link to={`/track-order?order=${order.orderNumber}`} target="_blank" className="panel-link mt-3 inline-block text-sm">
              See what the customer sees
            </Link>

            {order.statusHistory && order.statusHistory.length > 0 && (
              <ol className="mt-5 space-y-3 border-t border-ink-200 pt-4">
                {[...order.statusHistory].reverse().map((step, index) => (
                  <li key={index} className="flex gap-3 text-sm">
                    <span aria-hidden="true" className={`mt-1.5 h-2.5 w-2.5 flex-shrink-0 rounded-full ${index === 0 ? 'bg-brand' : 'bg-ink-300'}`} />
                    <span>
                      <span className="font-semibold text-ink-1000">{statusLabel(step.status)}</span>
                      <span className="block text-xs text-ink-500">
                        {dateTime(step.at)}
                        {step.by && ` by ${WHO[step.by] || step.by}`}
                      </span>
                    </span>
                  </li>
                ))}
              </ol>
            )}
          </section>

          <section className="card p-5 sm:p-6">
            <h2 className="text-lg font-bold text-ink-1000">What the customer agreed to</h2>
            <dl className="mt-3 divide-y divide-ink-100 text-sm">
              {[
                [
                  'Terms',
                  order.termsAccepted
                    ? order.termsAccepted.version
                      ? `${order.recyclerId?.companyName || order.recyclerName}’s terms, version ${order.termsAccepted.version}`
                      : 'Our terms only (the recycler had none yet)'
                    : 'Placed before customers were asked',
                ],
                ...offerFacts(order.offerTerms),
              ].map(([label, value]) => (
                <div key={label} className="flex justify-between gap-4 py-2">
                  <dt className="text-ink-600">{label}</dt>
                  <dd className="text-right font-medium text-ink-1000">{value}</dd>
                </div>
              ))}
            </dl>
            {order.deviceCondition && (
              <div className="mt-3 rounded-xl bg-ink-100 p-3 text-sm">
                <p className="font-semibold text-ink-1000">What counts as {order.deviceCondition.toLowerCase()}</p>
                <p className="mt-1 whitespace-pre-line leading-relaxed text-ink-700">
                  {order.offerTerms?.conditionMeaning || 'The recycler used our standard wording.'}
                </p>
              </div>
            )}
          </section>

          {offer && (
            <section className="card p-5 sm:p-6">
              <div className="flex items-center justify-between gap-3">
                <h2 className="text-lg font-bold text-ink-1000">New offer from the recycler</h2>
                <Badge tone={offer.status === 'accepted' ? 'green' : offer.status === 'declined' ? 'red' : 'outline'}>{titleCase(offer.status)}</Badge>
              </div>
              <p className="mt-3 text-2xl font-bold text-ink-1000">
                {money(offer.amendedPrice)} <span className="text-base font-medium text-ink-500 line-through">{money(offer.originalPrice)}</span>
              </p>
              {offer.reason && <p className="mt-2 text-sm text-ink-700">{offer.reason}</p>}
              <p className="mt-2 text-xs text-ink-500">
                Sent {dateTime(offer.createdAt)}
                {offer.respondedAt && `, answered ${dateTime(offer.respondedAt)}`}
              </p>
            </section>
          )}

          <section className="card p-5 sm:p-6">
            <h2 className="text-lg font-bold text-ink-1000">Notes</h2>
            <p className="mt-1 text-sm text-ink-600">Customers don’t see these.</p>
            <form onSubmit={addNote} className="mt-4 space-y-2">
              <textarea aria-label="New note" value={note} onChange={(event) => setNote(event.target.value)} rows={3} maxLength={2000} className="panel-input w-full" />
              <button type="submit" disabled={!note.trim() || busy !== ''} className="panel-btn panel-btn-outline">
                {busy === 'note' && <Loader2 aria-hidden="true" className="h-4 w-4 animate-spin" />}
                Add note
              </button>
            </form>
            {order.notes && order.notes.length > 0 && (
              <ul className="mt-4 space-y-3 border-t border-ink-200 pt-4">
                {[...order.notes].reverse().map((item) => (
                  <li key={item._id} className="text-sm">
                    <p className="whitespace-pre-line break-words text-ink-1000">{item.text}</p>
                    <p className="mt-0.5 text-xs text-ink-500">{dateTime(item.createdAt)}</p>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      </div>
    </PanelPage>
  );
}
