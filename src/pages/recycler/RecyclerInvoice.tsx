import { Loader2, Printer } from 'lucide-react';
import { FormEvent, useState } from 'react';
import { useParams } from 'react-router-dom';
import { InvoiceDetail } from '../../components/panel/billingTypes';
import Field from '../../components/panel/Field';
import { ChargeList, InvoiceDocument } from '../../components/panel/InvoiceParts';
import Loading from '../../components/panel/Loading';
import Modal from '../../components/panel/Modal';
import { useNotice } from '../../components/panel/Notice';
import PanelPage from '../../components/panel/PanelPage';
import { useLoad } from '../../hooks/useLoad';
import { recyclerAPI } from '../../services/api';
import { ApiResult } from '../../services/apiTypes';
import { errorText, money, shortDate } from '../../utils/format';

export default function RecyclerInvoice() {
  const { id = '' } = useParams<{ id: string }>();
  const notify = useNotice();
  const { data: invoice, setData, error, reload } = useLoad<InvoiceDetail>(() => recyclerAPI.billing.invoice(id), id);
  const [telling, setTelling] = useState(false);
  const [reference, setReference] = useState('');
  const [busy, setBusy] = useState(false);
  const back = { to: '/recycler/accounts', label: 'Accounts' };

  if (!invoice) {
    return (
      <PanelPage title="Invoice" back={back}>
        <Loading error={error} onRetry={reload} />
      </PanelPage>
    );
  }

  const tell = async (event: FormEvent) => {
    event.preventDefault();
    setBusy(true);
    try {
      const response = (await recyclerAPI.billing.saidPaid(id, reference.trim())) as ApiResult<InvoiceDetail>;
      if (response.data) setData(response.data);
      notify('Thanks. We’ll mark it paid once the money arrives.');
      setTelling(false);
    } catch (failure) {
      notify(errorText(failure), 'error');
    } finally {
      setBusy(false);
    }
  };

  return (
    <PanelPage
      title={`Invoice ${invoice.number}`}
      back={back}
      actions={
        <>
          <button type="button" onClick={() => window.print()} className="panel-btn panel-btn-outline print:hidden">
            <Printer aria-hidden="true" className="h-4 w-4" />
            Print or save as PDF
          </button>
          {invoice.balance > 0 && !invoice.recyclerSaysPaid?.at && (
            <button type="button" onClick={() => setTelling(true)} className="panel-btn panel-btn-primary print:hidden">
              I’ve paid
            </button>
          )}
        </>
      }
    >
      {invoice.recyclerSaysPaid?.at && invoice.balance > 0 && (
        <p className="rounded-2xl bg-brand-50 px-4 py-3 text-sm font-medium text-brand-800 print:hidden">
          You told us you paid on {shortDate(invoice.recyclerSaysPaid.at)}. It shows as paid once the money reaches us.
        </p>
      )}

      <InvoiceDocument invoice={invoice} />

      {invoice.payments.length > 0 && (
        <section className="card p-5 sm:p-6 print:hidden">
          <h2 className="font-bold text-ink-1000">Payments received</h2>
          <ul className="mt-3 divide-y divide-ink-100 text-sm">
            {invoice.payments.map((payment) => (
              <li key={payment._id} className="flex justify-between gap-4 py-2.5">
                <span>
                  {shortDate(payment.paidAt)}, {payment.method}
                  {payment.reference && <span className="text-ink-500"> ({payment.reference})</span>}
                </span>
                <span className="font-medium tabular-nums text-ink-1000">{money(payment.amount)}</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="card p-5 sm:p-6 print:break-before-page print:border-0 print:p-0">
        <h2 className="font-bold text-ink-1000">Orders on this invoice</h2>
        <p className="mt-1 text-sm text-ink-600">Something wrong? Email us with the order number before you pay.</p>
        <div className="mt-3">
          <ChargeList charges={invoice.charges} />
        </div>
      </section>

      {telling && (
        <Modal
          title="Tell us you’ve paid"
          onClose={() => setTelling(false)}
          footer={
            <>
              <button type="button" onClick={() => setTelling(false)} className="panel-btn panel-btn-outline">
                Cancel
              </button>
              <button type="submit" form="paid-form" disabled={busy} className="panel-btn panel-btn-primary">
                {busy && <Loader2 aria-hidden="true" className="h-4 w-4 animate-spin" />}
                Send
              </button>
            </>
          }
        >
          <form id="paid-form" onSubmit={tell} className="space-y-4">
            <p className="text-sm text-ink-700">
              We’ll look out for {money(invoice.balance)} and mark the invoice paid when it arrives.
            </p>
            <Field label="Payment reference you used" optional>
              <input data-first value={reference} onChange={(event) => setReference(event.target.value)} maxLength={120} className="panel-input w-full" placeholder={invoice.number} />
            </Field>
          </form>
        </Modal>
      )}
    </PanelPage>
  );
}
