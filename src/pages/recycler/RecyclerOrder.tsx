import { Download, Loader2, Mail, Phone, PoundSterling } from 'lucide-react';
import { ReactNode, useState } from 'react';
import { useParams } from 'react-router-dom';
import Badge, { SentBadge, statusTone } from '../../components/panel/Badge';
import Field from '../../components/panel/Field';
import Loading from '../../components/panel/Loading';
import { useNotice } from '../../components/panel/Notice';
import PanelPage from '../../components/panel/PanelPage';
import CounterOfferModal from '../../components/recycler/CounterOfferModal';
import {
  CounterOffer,
  fullAddress,
  OFFER_LABELS,
  phoneDetails,
  phoneName,
  postage,
  RecyclerOrder,
  remindersText,
  saveInvoice,
  statusLabel,
} from '../../components/recycler/orders';
import { ACTION_REQUIRED, CLOSED, emailsCustomer, REVALUED, StatusOption } from '../../data/orderStatuses';
import { useLoad } from '../../hooks/useLoad';
import { counterOfferAPI, recyclerAPI } from '../../services/api';
import { ApiResult } from '../../services/apiTypes';
import { dateTime, errorText, money, shortDate } from '../../utils/format';

const loadOrder = async (id: string) => {
  const [order, offers] = (await Promise.all([recyclerAPI.orders.getById(id), counterOfferAPI.getByOrder(id)])) as [
    ApiResult<RecyclerOrder>,
    ApiResult<CounterOffer[]>,
  ];
  return { data: order.data && { order: order.data, offers: offers.data || [] } };
};

function Card({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="card p-5 sm:p-6">
      <h2 className="mb-4 text-lg font-bold text-ink-1000">{title}</h2>
      {children}
    </section>
  );
}

function Detail({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="min-w-0">
      <dt className="text-xs font-medium text-ink-500">{label}</dt>
      <dd className="mt-0.5 break-words text-sm font-medium text-ink-1000">{children}</dd>
    </div>
  );
}

/** One order on a page of its own: the phone, the customer, the offers made, and the buttons that move it along. */
export default function RecyclerOrderPage() {
  const { id = '' } = useParams<{ id: string }>();
  const notify = useNotice();
  const { data, error, reload } = useLoad<{ order: RecyclerOrder; offers: CounterOffer[] }>(() => loadOrder(id), id);
  const { data: statuses } = useLoad<StatusOption[]>(recyclerAPI.orders.getOrderStatuses);
  const { data: payments } = useLoad<StatusOption[]>(recyclerAPI.orders.getPaymentStatuses);
  const [status, setStatus] = useState('');
  const [message, setMessage] = useState('');
  const [saving, setSaving] = useState(false);
  const [offering, setOffering] = useState(false);

  const back = { to: '/recycler/orders', label: 'All orders' };
  if (!data) {
    return (
      <PanelPage title="Order" back={back}>
        <Loading error={error} onRetry={reload} />
      </PanelPage>
    );
  }

  const { order, offers } = data;
  const canOffer = !CLOSED.includes(order.status) && offers[0]?.status !== 'pending';
  const chosen = status || order.status;
  const currentLabel = statusLabel(statuses, order.status);
  const needsMessage = chosen === ACTION_REQUIRED && !message.trim();

  const saveStatus = async () => {
    setSaving(true);
    try {
      await recyclerAPI.orders.updateStatus(id, chosen, message.trim() || undefined);
      notify(`Order ${order.orderNumber} is now: ${statusLabel(statuses, chosen)}`);
      setStatus('');
      setMessage('');
      await reload();
    } catch (failure) {
      notify(errorText(failure, 'We couldn’t change the status. Please try again.'), 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <PanelPage
      title={`Order ${order.orderNumber}`}
      subtitle={`Placed ${dateTime(order.createdAt)}`}
      back={back}
      actions={
        <>
          <button type="button" onClick={() => saveInvoice(order, currentLabel, statusLabel(payments, order.paymentStatus))} className="panel-btn panel-btn-outline">
            <Download aria-hidden="true" className="h-4 w-4" />
            Invoice
          </button>
          {canOffer && (
            <button type="button" onClick={() => setOffering(true)} className="panel-btn panel-btn-outline">
              <PoundSterling aria-hidden="true" className="h-4 w-4" />
              Change the price
            </button>
          )}
        </>
      }
    >
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1.6fr,1fr] lg:items-start">
        <div className="min-w-0 space-y-6">
          <section className="card flex flex-wrap items-center gap-5 p-5 sm:p-6">
            {order.deviceId?.image && <img src={order.deviceId.image} alt="" className="h-24 w-24 rounded-xl border border-ink-200 object-contain p-2" />}
            <div className="min-w-0 flex-1 basis-48">
              <p className="text-lg font-bold text-ink-1000">{phoneName(order)}</p>
              <p className="text-sm text-ink-600">{phoneDetails(order)}</p>
              <div className="mt-3 flex flex-wrap gap-2">
                <Badge tone={statusTone(order.status)}>{currentLabel}</Badge>
                <Badge tone={statusTone(order.paymentStatus)}>Payment: {statusLabel(payments, order.paymentStatus)}</Badge>
              </div>
            </div>
            <p className="text-3xl font-bold tracking-tight text-ink-1000">{money(order.amount)}</p>
          </section>

          <Card title="Change the status">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Status">
                <select
                  value={chosen}
                  onChange={({ target: { value } }) => (value === REVALUED && canOffer ? setOffering(true) : setStatus(value))}
                  className="panel-input w-full"
                >
                  {!statuses && <option value={order.status}>{currentLabel}</option>}
                  {statuses
                    ?.filter(({ name }) => name !== REVALUED || name === order.status || canOffer)
                    .map(({ _id, name }) => (
                      <option key={_id} value={name}>
                        {statusLabel(statuses, name)}
                        {name === REVALUED && name !== order.status && ' (send a new price)'}
                      </option>
                    ))}
                </select>
              </Field>
              <Field label={chosen === ACTION_REQUIRED ? 'What the customer needs to do' : 'Message to the customer'} optional={chosen !== ACTION_REQUIRED}>
                <input
                  type="text"
                  value={message}
                  onChange={(event) => setMessage(event.target.value)}
                  placeholder={chosen === ACTION_REQUIRED ? 'Sign out of iCloud so we can check your phone' : undefined}
                  maxLength={500}
                  className="panel-input w-full"
                />
              </Field>
            </div>
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
              <p className="min-w-0 flex-1 basis-60 text-xs text-ink-500">
                {emailsCustomer(statuses, chosen) ? 'The customer gets an email.' : 'The customer isn’t emailed about this status.'} A completed order is marked as paid.
              </p>
              <button type="button" onClick={saveStatus} disabled={saving || needsMessage || chosen === order.status} className="panel-btn panel-btn-primary">
                {saving && <Loader2 aria-hidden="true" className="h-4 w-4 animate-spin" />}
                Save status
              </button>
            </div>
          </Card>

          {offers.map((offer) => (
            <section key={offer._id} className="card p-5 text-sm sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-lg font-bold text-ink-1000">
                  New price: {money(offer.amendedPrice)} <span className="text-sm font-normal text-ink-500">(was {money(offer.originalPrice)})</span>
                </h2>
                <Badge tone={{ accepted: 'green', declined: 'red', pending: 'outline', expired: 'grey' }[offer.status] as 'green'}>{OFFER_LABELS[offer.status]}</Badge>
              </div>
              <p className="mt-2 whitespace-pre-line text-ink-700">{offer.reason}</p>
              {offer.customerNotes && <p className="mt-2 text-ink-700">Customer’s reply: {offer.customerNotes}</p>}
              {Boolean(offer.images?.length) && (
                <div className="mt-3 flex flex-wrap gap-2">
                  {offer.images!.map(({ url }, index) => (
                    <a key={url} href={url} target="_blank" rel="noreferrer">
                      <img src={url} alt={`Picture ${index + 1}`} className="h-20 w-20 rounded-lg border border-ink-200 object-cover" />
                    </a>
                  ))}
                </div>
              )}
              <p className="mt-2 text-xs text-ink-500">
                Sent {shortDate(offer.createdAt)}
                {offer.respondedAt && `, answered ${shortDate(offer.respondedAt)}`}
              </p>
            </section>
          ))}
        </div>

        <div className="min-w-0 space-y-6">
          <Card title="Customer">
            <dl className="space-y-4">
              <Detail label="Name">{order.customerName}</Detail>
              <Detail label="Email">{order.customerEmail}</Detail>
              <Detail label="Phone number">{order.customerPhone}</Detail>
              <Detail label="Address">{fullAddress(order) || 'Not given'}</Detail>
              {order.deviceNotes && <Detail label="Notes from the customer">{order.deviceNotes}</Detail>}
            </dl>
            <div className="mt-5 flex flex-wrap gap-2">
              <a href={`mailto:${order.customerEmail}?subject=${encodeURIComponent(`Your order ${order.orderNumber}`)}`} className="panel-btn panel-btn-outline">
                <Mail aria-hidden="true" className="h-4 w-4" /> Email
              </a>
              <a href={`tel:${order.customerPhone.replace(/\s/g, '')}`} className="panel-btn panel-btn-outline">
                <Phone aria-hidden="true" className="h-4 w-4" /> Call
              </a>
            </div>
          </Card>

          <Card title="Postage">
            <dl className="space-y-4">
              <Detail label="How it is posted">{postage(order)}</Detail>
              <Detail label="Has the customer posted it?">
                <span className="flex flex-wrap items-center gap-2">
                  <SentBadge answer={order.customerSent?.answer} />
                  {order.customerSent?.answeredAt && <span className="text-xs font-normal text-ink-500">{dateTime(order.customerSent.answeredAt)}</span>}
                </span>
              </Detail>
              <Detail label="Tracking number">{order.trackingNumber || 'Not given'}</Detail>
              {Boolean(order.reminders?.length) && <Detail label="Reminders we’ve emailed">{remindersText(order.reminders)}</Detail>}
            </dl>
          </Card>

          <Card title="History">
            <ul className="space-y-2 text-sm text-ink-700">
              <li>Order placed, {dateTime(order.createdAt)}</li>
              {order.statusHistory
                ?.slice(1) // the first is the order being placed
                .map(({ status: name, at }) => (
                  <li key={`${name} ${at}`}>
                    {statusLabel(statuses, name)}, {dateTime(at)}
                  </li>
                ))}
              {order.notes?.map((note) => (
                <li key={note._id}>
                  Note: {note.text}, {dateTime(note.createdAt)}
                </li>
              ))}
            </ul>
          </Card>
        </div>
      </div>

      {offering && (
        <CounterOfferModal
          order={order}
          onClose={() => setOffering(false)}
          onSent={() => {
            setOffering(false);
            setStatus('');
            notify('New price sent to the customer');
            reload();
          }}
        />
      )}
    </PanelPage>
  );
}
