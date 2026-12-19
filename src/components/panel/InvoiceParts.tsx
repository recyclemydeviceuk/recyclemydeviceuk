import { money, monthName, shortDate } from '../../utils/format';
import Badge from './Badge';
import { ChargeRow, InvoiceDetail, InvoiceStatus } from './billingTypes';

const STATUS: Record<InvoiceStatus, [string, 'green' | 'grey' | 'red' | 'outline']> = {
  unpaid: ['Unpaid', 'outline'],
  part_paid: ['Part paid', 'outline'],
  overdue: ['Overdue', 'red'],
  paid: ['Paid', 'green'],
  void: ['Void', 'grey'],
};

export function InvoiceBadge({ status }: { status: InvoiceStatus }) {
  const [label, tone] = STATUS[status] || STATUS.unpaid;
  return <Badge tone={tone}>{label}</Badge>;
}

/** Where a charge stands, and any question asked about it. */
export function ChargeBadge({ charge }: { charge: ChargeRow }) {
  if (charge.state === 'waived') return <Badge tone="grey">Taken off</Badge>;
  if (charge.query?.status === 'open') return <Badge tone="outline">Question sent</Badge>;
  if (charge.state === 'invoiced') return <Badge tone="green">{charge.invoiceNumber || 'Invoiced'}</Badge>;
  return <Badge tone="outline">To invoice</Badge>;
}

const lines = (text?: string) => (text || '').split(/,\s*|\n/).filter(Boolean);

/** The invoice itself, laid out like a printed page. */
export function InvoiceDocument({ invoice }: { invoice: InvoiceDetail }) {
  const { seller, buyer, payTo } = invoice;
  const canPay = payTo?.sortCode && payTo.accountNumber;
  return (
    <article className="card p-6 sm:p-10 print:border-0 print:p-0 print:shadow-none">
      <header className="flex flex-wrap items-start justify-between gap-6 border-b border-ink-200 pb-6">
        <div>
          <img src="/logo.png" alt="Recycle My Device" className="h-12 w-auto" />
          <p className="mt-3 font-semibold text-ink-1000">{seller?.name}</p>
          <div className="text-sm text-ink-600">
            {lines(seller?.address).map((line) => (
              <p key={line}>{line}</p>
            ))}
            {seller?.email && <p>{seller.email}</p>}
            {seller?.companyNumber && <p>Company number {seller.companyNumber}</p>}
            {seller?.vatNumber && <p>VAT number {seller.vatNumber}</p>}
          </div>
        </div>
        <div className="text-left sm:text-right">
          <h2 className="text-3xl font-bold tracking-tight text-ink-1000">Invoice</h2>
          <p className="mt-1 font-mono text-lg font-semibold text-ink-1000">{invoice.number}</p>
          <div className="mt-2 print:hidden">
            <InvoiceBadge status={invoice.status} />
          </div>
        </div>
      </header>

      <div className="grid gap-6 border-b border-ink-200 py-6 sm:grid-cols-2">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-ink-500">Bill to</p>
          <p className="mt-1 font-semibold text-ink-1000">{buyer?.name}</p>
          <div className="text-sm text-ink-600">
            {lines(buyer?.address).map((line) => (
              <p key={line}>{line}</p>
            ))}
            {buyer?.email && <p>{buyer.email}</p>}
          </div>
        </div>
        <dl className="grid grid-cols-[auto,1fr] gap-x-6 gap-y-1 text-sm sm:justify-self-end">
          <dt className="text-ink-500">Period</dt>
          <dd className="font-medium text-ink-1000">{monthName(invoice.month)}</dd>
          <dt className="text-ink-500">Issued</dt>
          <dd className="font-medium text-ink-1000">{shortDate(invoice.issuedAt)}</dd>
          <dt className="text-ink-500">Due</dt>
          <dd className="font-medium text-ink-1000">{shortDate(invoice.dueAt)}</dd>
        </dl>
      </div>

      <table className="mt-6 w-full text-sm">
        <thead>
          <tr className="border-b border-ink-200 text-left text-xs uppercase tracking-wide text-ink-500">
            <th className="pb-2 font-semibold">Description</th>
            <th className="pb-2 text-right font-semibold">Qty</th>
            <th className="pb-2 text-right font-semibold">Price</th>
            <th className="pb-2 text-right font-semibold">Amount</th>
          </tr>
        </thead>
        <tbody>
          {invoice.lines.map((line) => (
            <tr key={`${line.kind}-${line.unitPrice}`} className="border-b border-ink-100">
              <td className="py-3 pr-3 text-ink-1000">{line.description}</td>
              <td className="py-3 text-right tabular-nums">{line.quantity}</td>
              <td className="py-3 text-right tabular-nums">{money(line.unitPrice)}</td>
              <td className="py-3 text-right font-medium tabular-nums text-ink-1000">{money(line.amount)}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <dl className="ml-auto mt-4 w-full max-w-xs space-y-1.5 text-sm">
        {invoice.vat > 0 && (
          <>
            <div className="flex justify-between">
              <dt className="text-ink-600">Subtotal</dt>
              <dd className="tabular-nums">{money(invoice.subtotal)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-ink-600">VAT at {invoice.vatRate}%</dt>
              <dd className="tabular-nums">{money(invoice.vat)}</dd>
            </div>
          </>
        )}
        <div className="flex justify-between border-t border-ink-200 pt-2 text-base font-bold text-ink-1000">
          <dt>Total</dt>
          <dd className="tabular-nums">{money(invoice.total)}</dd>
        </div>
        {invoice.paid > 0 && (
          <>
            <div className="flex justify-between">
              <dt className="text-ink-600">Paid</dt>
              <dd className="tabular-nums">−{money(invoice.paid)}</dd>
            </div>
            <div className="flex justify-between font-semibold text-ink-1000">
              <dt>Left to pay</dt>
              <dd className="tabular-nums">{money(invoice.balance)}</dd>
            </div>
          </>
        )}
      </dl>
      {invoice.vat === 0 && <p className="mt-2 text-right text-xs text-ink-500">No VAT charged.</p>}
      {invoice.waived?.count > 0 && (
        <p className="mt-1 text-right text-xs text-ink-500">
          {invoice.waived.count} charge{invoice.waived.count === 1 ? '' : 's'} worth {money(invoice.waived.amount)} taken off before this invoice.
        </p>
      )}

      <section className="mt-8 rounded-2xl bg-ink-50 p-5 print:border print:border-ink-200 print:bg-white">
        <h3 className="font-semibold text-ink-1000">How to pay</h3>
        {canPay ? (
          <dl className="mt-3 grid grid-cols-[auto,1fr] gap-x-6 gap-y-1 text-sm">
            {[
              ['Account name', payTo.accountName],
              ['Bank', payTo.bankName],
              ['Sort code', payTo.sortCode],
              ['Account number', payTo.accountNumber],
              ['Reference', invoice.number],
            ]
              .filter(([, value]) => value)
              .map(([label, value]) => (
                <div key={label} className="contents">
                  <dt className="text-ink-500">{label}</dt>
                  <dd className="font-mono font-semibold text-ink-1000">{value}</dd>
                </div>
              ))}
          </dl>
        ) : (
          <p className="mt-2 text-sm text-ink-600">
            Bank details will be sent to you by email. Please use <strong>{invoice.number}</strong> as the payment reference.
          </p>
        )}
        {payTo?.note && <p className="mt-3 text-sm text-ink-600">{payTo.note}</p>}
        <p className="mt-3 text-sm text-ink-600">Please pay by {shortDate(invoice.dueAt)}.</p>
      </section>
    </article>
  );
}

/** The orders behind an invoice. */
export function ChargeList({ charges }: { charges: ChargeRow[] }) {
  return (
    <ul className="divide-y divide-ink-100 text-sm">
      {charges.map((charge) => (
        <li key={charge.id} className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 py-2.5">
          <span className="min-w-0">
            <span className="font-mono font-semibold text-ink-1000">{charge.orderNumber}</span>
            <span className="ml-2 text-ink-600">
              {charge.kind === 'order' ? 'Order placed' : 'Phone received'} {shortDate(charge.at)}
              {charge.device && `, ${charge.device}`}
            </span>
          </span>
          <span className="font-medium tabular-nums text-ink-1000">{money(charge.amount)}</span>
        </li>
      ))}
    </ul>
  );
}
