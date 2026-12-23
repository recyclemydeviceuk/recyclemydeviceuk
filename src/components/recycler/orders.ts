import type { StatusOption } from '../../data/orderStatuses';
import { CsvColumn } from '../../utils/csv';
import { money, shortDate, titleCase } from '../../utils/format';

export interface CounterOffer {
  _id: string;
  status: 'pending' | 'accepted' | 'declined' | 'expired';
  originalPrice: number;
  amendedPrice: number;
  reason: string;
  createdAt: string;
  respondedAt?: string;
  images?: { url: string }[];
  customerNotes?: string;
}

export interface RecyclerOrder {
  _id: string;
  orderNumber: string;
  recyclerName?: string;
  deviceId?: { _id: string; name: string; image?: string } | null;
  deviceName?: string;
  deviceCondition: string;
  storage?: string;
  deviceNotes?: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  address?: string;
  city?: string;
  postcode?: string;
  postageOption?: 'print_label' | 'send_pack';
  customerSent?: { answer?: 'yes' | 'no'; answeredAt?: string };
  trackingNumber?: string;
  /** Emails asking the customer to post the phone. */
  reminders?: { day: number; sentAt: string }[];
  amount: number;
  status: string;
  statusHistory?: { status: string; at: string; by?: string }[];
  paymentStatus: string;
  receivedAt?: string;
  completedAt?: string;
  createdAt: string;
  notes?: { _id: string; text: string; createdAt: string }[];
  /** The newest one. Only in the list. */
  counterOffer?: CounterOffer;
}

/** The wording an admin chose for a status, or a readable version of its name. */
export const statusLabel = (options: StatusOption[] | null, name: string) =>
  options?.find((option) => option.name === name)?.label || titleCase(name.replace(/_/g, ' '));

export const phoneName = (order: Pick<RecyclerOrder, 'deviceId' | 'deviceName'>) => order.deviceId?.name || order.deviceName || 'Phone';

export const phoneDetails = (order: Pick<RecyclerOrder, 'storage' | 'deviceCondition'>) =>
  [order.storage, titleCase(order.deviceCondition)].filter(Boolean).join(', ');

export const fullAddress = (order: RecyclerOrder) => [order.address, order.city, order.postcode].filter(Boolean).join(', ');

export const postage = (order: RecyclerOrder) => (order.postageOption === 'send_pack' ? 'Send the customer a postage pack' : 'Customer prints a free label');

/** "Day 1 on 24 Dec 2026, day 3 on 26 Dec 2026" */
export const remindersText = (reminders: RecyclerOrder['reminders'] = []) =>
  reminders.map(({ day, sentAt }, index) => `${index ? 'day' : 'Day'} ${day} on ${shortDate(sentAt)}`).join(', ');

export const OFFER_LABELS: Record<CounterOffer['status'], string> = {
  pending: 'Waiting for the customer',
  accepted: 'Customer accepted',
  declined: 'Customer declined',
  expired: 'Ran out with no answer',
};

export const orderCsv = (statuses: StatusOption[] | null, payments: StatusOption[] | null): CsvColumn<RecyclerOrder>[] => [
  ['Order number', (order) => order.orderNumber],
  ['Placed', (order) => shortDate(order.createdAt)],
  ['Status', (order) => statusLabel(statuses, order.status)],
  ['Payment', (order) => statusLabel(payments, order.paymentStatus)],
  ['Phone', phoneName],
  ['Storage', (order) => order.storage],
  ['Condition', (order) => titleCase(order.deviceCondition)],
  ['Price (£)', (order) => order.amount.toFixed(2)],
  ['Customer', (order) => order.customerName],
  ['Email', (order) => order.customerEmail],
  ['Phone number', (order) => order.customerPhone],
  ['Address', (order) => order.address],
  ['City', (order) => order.city],
  ['Postcode', (order) => order.postcode],
  ['Postage', postage],
  ['Customer posted it', (order) => order.customerSent?.answer || ''],
  ['Tracking number', (order) => order.trackingNumber],
  ['Phone received', (order) => shortDate(order.receivedAt)],
  ['Completed', (order) => shortDate(order.completedAt)],
];

const escapeHtml = (text: string) =>
  text.replace(/[&<>"']/g, (character) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[character]!);

/** Saves the order as a page that can be printed or kept. */
export function saveInvoice(order: RecyclerOrder, status: string, payment: string) {
  const row = (label: string, value?: string) => (value ? `<p><span>${label}</span>${escapeHtml(value)}</p>` : '');
  const html = `<!DOCTYPE html>
<html lang="en-GB">
<head>
<meta charset="utf-8">
<title>Invoice ${escapeHtml(order.orderNumber)}</title>
<style>
  body { font-family: Arial, sans-serif; max-width: 760px; margin: 0 auto; padding: 40px 24px; color: #16201b; }
  header { border-bottom: 3px solid #00bf63; padding-bottom: 20px; margin-bottom: 28px; }
  header img { height: 72px; }
  h1 { font-size: 24px; margin: 16px 0 0; }
  h2 { font-size: 15px; margin: 0 0 10px; color: #007f41; }
  .columns { display: flex; flex-wrap: wrap; gap: 32px; margin-bottom: 28px; }
  .columns > div { flex: 1 1 280px; }
  p { margin: 6px 0; font-size: 14px; }
  p span { display: inline-block; width: 110px; color: #5c6b63; }
  table { width: 100%; border-collapse: collapse; font-size: 14px; }
  th { background: #00bf63; color: #fff; text-align: left; padding: 10px; }
  td { padding: 10px; border-bottom: 1px solid #dfe5e2; }
  .amount { text-align: right; }
  .total td { font-weight: bold; border-bottom: 0; }
</style>
</head>
<body>
<header>
  <img src="${window.location.origin}/logo.png" alt="Recycle My Device">
  <h1>Invoice ${escapeHtml(order.orderNumber)}</h1>
</header>
<div class="columns">
  <div>
    <h2>Order</h2>
    ${row('Order date', shortDate(order.createdAt))}
    ${row('Status', status)}
    ${row('Payment', payment)}
    ${row('Completed', shortDate(order.completedAt))}
    ${row('Bought by', order.recyclerName)}
  </div>
  <div>
    <h2>Customer</h2>
    ${row('Name', order.customerName)}
    ${row('Email', order.customerEmail)}
    ${row('Phone', order.customerPhone)}
    ${row('Address', fullAddress(order))}
  </div>
</div>
<table>
  <tr><th>Phone</th><th>Storage</th><th>Condition</th><th class="amount">Price</th></tr>
  <tr>
    <td>${escapeHtml(phoneName(order))}</td>
    <td>${escapeHtml(order.storage || '')}</td>
    <td>${escapeHtml(titleCase(order.deviceCondition))}</td>
    <td class="amount">${money(order.amount)}</td>
  </tr>
  <tr class="total"><td colspan="3" class="amount">Total</td><td class="amount">${money(order.amount)}</td></tr>
</table>
</body>
</html>`;

  const link = document.createElement('a');
  link.href = URL.createObjectURL(new Blob([html], { type: 'text/html' }));
  link.download = `Invoice-${order.orderNumber}.html`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(link.href);
}
