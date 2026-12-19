import { Loader2, Mail, Printer, Trash2 } from 'lucide-react';
import { FormEvent, useState } from 'react';
import { useParams } from 'react-router-dom';
import { InvoiceDetail } from '../../components/panel/billingTypes';
import Field from '../../components/panel/Field';
import { ChargeList, InvoiceDocument } from '../../components/panel/InvoiceParts';
import Loading from '../../components/panel/Loading';
import Modal, { ConfirmModal } from '../../components/panel/Modal';
import { useNotice } from '../../components/panel/Notice';
import PanelPage from '../../components/panel/PanelPage';
import ReasonModal from '../../components/panel/ReasonModal';
import { useLoad } from '../../hooks/useLoad';
import { adminAPI } from '../../services/api';
import { ApiResult } from '../../services/apiTypes';
import { dateTime, errorText, money, monthName, shortDate } from '../../utils/format';

const METHODS = ['Bank transfer', 'Card', 'Cash', 'Cheque', 'Other'];
const today = () => new Date().toLocaleDateString('en-CA', { timeZone: 'Europe/London' });

export default function AdminInvoice() {
  const { id = '' } = useParams<{ id: string }>();
  const notify = useNotice();
  const { data: invoice, setData, error, reload } = useLoad<InvoiceDetail>(() => adminAPI.billing.invoice(id), id);
  const [open, setOpen] = useState<'' | 'pay' | 'void' | 'remind'>('');
  const [removing, setRemoving] = useState('');
  const [busy, setBusy] = useState(false);
  const [payment, setPayment] = useState({ amount: '', paidAt: today(), method: METHODS[0], reference: '' });
  const back = { to: '/panel/accounts', label: 'Accounts' };

  if (!invoice) {
    return (
      <PanelPage title="Invoice" back={back}>
        <Loading error={error} onRetry={reload} />
      </PanelPage>
    );
  }

  /** Runs one change, shows the invoice it returns and says how it went. */
  const run = async (work: () => Promise<unknown>, done: string) => {
    setBusy(true);
    try {
      const response = (await work()) as ApiResult<InvoiceDetail>;
      if (response.data) setData(response.data);
      notify(done);
      setOpen('');
      setRemoving('');
    } catch (failure) {
      notify(errorText(failure), 'error');
      throw failure;
    } finally {
      setBusy(false);
    }
  };

  const openPayment = () => {
    setPayment({ amount: invoice.balance.toFixed(2), paidAt: today(), method: METHODS[0], reference: invoice.recyclerSaysPaid?.reference || '' });
    setOpen('pay');
  };

  const pay = (event: FormEvent) => {
    event.preventDefault();
    run(() => adminAPI.billing.recordPayment(id, { ...payment, amount: Number(payment.amount) }), 'Payment recorded').catch(() => undefined);
  };

  const live = invoice.status !== 'void';

  return (
    <PanelPage
      title={`Invoice ${invoice.number}`}
      subtitle={invoice.buyer?.name}
      back={back}
      actions={
        <>
          <button type="button" onClick={() => window.print()} className="panel-btn panel-btn-outline print:hidden">
            <Printer aria-hidden="true" className="h-4 w-4" />
            Print
          </button>
          {live && invoice.balance > 0 && (
            <>
              <button type="button" onClick={() => setOpen('remind')} className="panel-btn panel-btn-outline print:hidden">
                <Mail aria-hidden="true" className="h-4 w-4" />
                Email a reminder
              </button>
              <button type="button" onClick={openPayment} className="panel-btn panel-btn-primary print:hidden">
                Record a payment
              </button>
            </>
          )}
        </>
      }
    >
      {invoice.recyclerSaysPaid?.at && invoice.balance > 0 && live && (
        <p className="rounded-2xl bg-brand-50 px-4 py-3 text-sm font-medium text-brand-800 print:hidden">
          {invoice.buyer?.name} said they paid on {dateTime(invoice.recyclerSaysPaid.at)}
          {invoice.recyclerSaysPaid.reference && `, reference ${invoice.recyclerSaysPaid.reference}`}. Check your bank, then record the payment.
        </p>
      )}
      {invoice.voided?.at && (
        <p className="rounded-2xl bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
          Voided on {dateTime(invoice.voided.at)} by {invoice.voided.by}: {invoice.voided.reason}. Its charges are back in {monthName(invoice.month)} to invoice again.
        </p>
      )}

      <InvoiceDocument invoice={invoice} />

      <div className="grid gap-6 lg:grid-cols-2 print:hidden">
        <section className="card p-5 sm:p-6">
          <h2 className="font-bold text-ink-1000">Payments</h2>
          {invoice.payments.length ? (
            <ul className="mt-3 divide-y divide-ink-100 text-sm">
              {invoice.payments.map((item) => (
                <li key={item._id} className="flex items-center justify-between gap-3 py-2.5">
                  <span className="min-w-0">
                    {shortDate(item.paidAt)}, {item.method}
                    {item.reference && <span className="text-ink-500"> ({item.reference})</span>}
                    {item.recordedBy && <span className="block text-xs text-ink-500">Recorded by {item.recordedBy}</span>}
                  </span>
                  <span className="flex items-center gap-2">
                    <span className="font-medium tabular-nums text-ink-1000">{money(item.amount)}</span>
                    <button type="button" onClick={() => setRemoving(item._id)} aria-label="Remove this payment" className="rounded-lg p-1.5 text-ink-500 hover:bg-red-50 hover:text-red-600">
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-2 text-sm text-ink-600">No payments yet.</p>
          )}
          {invoice.remindedAt && <p className="mt-3 text-xs text-ink-500">Last reminder emailed {dateTime(invoice.remindedAt)}.</p>}
          {live && invoice.payments.length === 0 && (
            <button type="button" onClick={() => setOpen('void')} className="panel-link mt-4 text-sm text-red-600">
              Void this invoice
            </button>
          )}
        </section>
        <section className="card p-5 sm:p-6">
          <h2 className="font-bold text-ink-1000">Orders on this invoice</h2>
          <div className="mt-2">
            <ChargeList charges={invoice.charges} />
          </div>
        </section>
      </div>

      {open === 'pay' && (
        <Modal
          title="Record a payment"
          onClose={() => setOpen('')}
          footer={
            <>
              <button type="button" onClick={() => setOpen('')} className="panel-btn panel-btn-outline">
                Cancel
              </button>
              <button type="submit" form="payment-form" disabled={busy} className="panel-btn panel-btn-primary">
                {busy && <Loader2 aria-hidden="true" className="h-4 w-4 animate-spin" />}
                Save payment
              </button>
            </>
          }
        >
          <form id="payment-form" onSubmit={pay} className="grid gap-4 sm:grid-cols-2">
            <Field label="Amount received" hint={`${money(invoice.balance)} left to pay`}>
              <input data-first type="number" min="0.01" max={invoice.balance} step="0.01" required value={payment.amount} onChange={(event) => setPayment({ ...payment, amount: event.target.value })} className="panel-input w-full" />
            </Field>
            <Field label="Day it arrived">
              <input type="date" required max={today()} value={payment.paidAt} onChange={(event) => setPayment({ ...payment, paidAt: event.target.value })} className="panel-input w-full" />
            </Field>
            <Field label="Paid by">
              <select value={payment.method} onChange={(event) => setPayment({ ...payment, method: event.target.value })} className="panel-input w-full">
                {METHODS.map((method) => (
                  <option key={method}>{method}</option>
                ))}
              </select>
            </Field>
            <Field label="Reference" optional>
              <input value={payment.reference} maxLength={120} onChange={(event) => setPayment({ ...payment, reference: event.target.value })} className="panel-input w-full" />
            </Field>
          </form>
        </Modal>
      )}
      {open === 'remind' && (
        <ConfirmModal
          title="Email a reminder?"
          confirmLabel="Send reminder"
          busy={busy}
          onClose={() => setOpen('')}
          onConfirm={() => run(() => adminAPI.billing.remind(id), 'Reminder sent').catch(() => undefined)}
        >
          {invoice.buyer?.name} gets an email saying {money(invoice.balance)} is left to pay on {invoice.number}, with how to pay.
        </ConfirmModal>
      )}
      {open === 'void' && (
        <ReasonModal
          title={`Void ${invoice.number}?`}
          label="Why?"
          placeholder="For example: a charge was wrong"
          intro="The invoice stays on record as void, and its charges go back to the month so you can fix them and invoice again."
          confirmLabel="Void invoice"
          danger
          onClose={() => setOpen('')}
          onSubmit={(reason) => run(() => adminAPI.billing.void(id, reason), 'Invoice voided')}
        />
      )}
      {removing && (
        <ConfirmModal
          title="Remove this payment?"
          confirmLabel="Remove"
          danger
          busy={busy}
          onClose={() => setRemoving('')}
          onConfirm={() => run(() => adminAPI.billing.removePayment(id, removing), 'Payment removed').catch(() => undefined)}
        >
          Only do this if it was recorded by mistake. The invoice goes back to showing what is left to pay.
        </ConfirmModal>
      )}
    </PanelPage>
  );
}
