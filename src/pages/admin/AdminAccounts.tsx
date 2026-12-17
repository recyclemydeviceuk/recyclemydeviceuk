import { Loader2 } from 'lucide-react';
import { FormEvent, useState } from 'react';
import Accounts, { AccountMonth } from '../../components/panel/Accounts';
import Field from '../../components/panel/Field';
import Loading from '../../components/panel/Loading';
import { useNotice } from '../../components/panel/Notice';
import PanelPage from '../../components/panel/PanelPage';
import { useLoad } from '../../hooks/useLoad';
import { adminAPI } from '../../services/api';
import { errorText } from '../../utils/format';

interface Fees {
  order: number;
  received: number;
  showToRecyclers: boolean;
}

function FeesForm({ fees, onSaved }: { fees: Fees; onSaved: () => void }) {
  const notify = useNotice();
  const [order, setOrder] = useState(String(fees.order));
  const [received, setReceived] = useState(String(fees.received));
  const [show, setShow] = useState(fees.showToRecyclers);
  const [saving, setSaving] = useState(false);

  const save = async (event: FormEvent) => {
    event.preventDefault();
    setSaving(true);
    try {
      await adminAPI.accounts.saveFees({ order: Number(order), received: Number(received), showToRecyclers: show });
      notify('Fees saved');
      onSaved();
    } catch (error) {
      notify(errorText(error), 'error');
    } finally {
      setSaving(false);
    }
  };

  const amount = (value: string, onChange: (value: string) => void) => (
    <span className="relative block">
      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-ink-500">£</span>
      <input
        type="number"
        min="0"
        max="1000"
        step="0.01"
        required
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="panel-input w-full pl-7"
      />
    </span>
  );

  return (
    <form onSubmit={save} className="card p-5 sm:p-6">
      <h2 className="text-lg font-bold text-ink-1000">What you charge recyclers</h2>
      <p className="mt-1 text-sm text-ink-600">A change applies from this month on. Earlier months keep the fees they had.</p>
      <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-[1fr,1fr,1.4fr,auto] lg:items-end">
        <Field label="For every order">{amount(order, setOrder)}</Field>
        <Field label="Extra when the phone arrives">{amount(received, setReceived)}</Field>
        <label className="flex min-h-10 cursor-pointer items-center gap-3 text-sm text-ink-800">
          <input type="checkbox" checked={show} onChange={(event) => setShow(event.target.checked)} className="h-4 w-4 accent-brand" />
          Show the fees to recyclers in their portal
        </label>
        <button type="submit" disabled={saving} className="panel-btn panel-btn-primary">
          {saving && <Loader2 aria-hidden="true" className="h-4 w-4 animate-spin" />}
          Save fees
        </button>
      </div>
    </form>
  );
}

export default function AdminAccounts() {
  const { data, error, reload } = useLoad<{ months: AccountMonth[]; fees: Fees }>(adminAPI.accounts.getMonths);

  return (
    <PanelPage title="Accounts" subtitle="How many orders and phones each recycler received, month by month">
      {data ? (
        <>
          <Accounts admin showFees months={data.months} loadOrders={adminAPI.accounts.getMonth} />
          <FeesForm fees={data.fees} onSaved={reload} />
        </>
      ) : (
        <Loading error={error} onRetry={reload} />
      )}
    </PanelPage>
  );
}
