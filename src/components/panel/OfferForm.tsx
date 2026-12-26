import { Loader2 } from 'lucide-react';
import { FormEvent, useState } from 'react';
import {
  CONDITION_KEYS,
  ConditionKey,
  conditionMeaning,
  ConditionMeanings,
  MAX_CONDITION_TEXT,
  MAX_WORDS,
  PAY_PERIODS,
  PayPeriod,
  paidLabel,
  PRICE_HELD_DAYS,
  RecyclerOffer,
  returnLabel,
  wordCount,
} from '../../data/offer';
import { adminAPI } from '../../services/api';
import { ApiResult } from '../../services/apiTypes';
import { errorText } from '../../utils/format';
import Field from './Field';
import { useNotice } from './Notice';
import Words from './Words';

interface OfferFormProps {
  id: string;
  name: string;
  saved: RecyclerOffer;
  meanings?: ConditionMeanings;
  onSaved: (offer: RecyclerOffer) => void;
}

/** What a recycler promises next to its prices. An admin fills this in when the recycler asks. */
export default function OfferForm({ id, name, saved, meanings, onSaved }: OfferFormProps) {
  const notify = useNotice();
  const [offer, setOffer] = useState<RecyclerOffer>({
    payPeriod: saved.payPeriod,
    priceHeldDays: saved.priceHeldDays,
    returnFee: saved.returnFee ?? 0,
    postageLabel: saved.postageLabel !== false,
    postagePack: saved.postagePack !== false,
  });
  const [conditions, setConditions] = useState<Record<ConditionKey, string>>(() =>
    Object.fromEntries(CONDITION_KEYS.map((key) => [key, saved.conditions?.[key] || ''])) as Record<ConditionKey, string>,
  );
  const [fee, setFee] = useState(String(saved.returnFee ?? 0));
  const [saving, setSaving] = useState(false);

  const save = async (event: FormEvent) => {
    event.preventDefault();
    setSaving(true);
    try {
      const response = (await adminAPI.recyclers.saveOffer(id, { ...offer, returnFee: Number(fee), conditions })) as ApiResult<RecyclerOffer>;
      notify(`Saved. Customers see this next to ${name}’s prices.`);
      if (response.data) onSaved(response.data);
    } catch (failure) {
      notify(errorText(failure), 'error');
    } finally {
      setSaving(false);
    }
  };

  const choice = (selected: boolean, label: string, onClick: () => void) => (
    <button
      key={label}
      type="button"
      aria-pressed={selected}
      onClick={onClick}
      className={`h-11 rounded-xl px-4 text-sm font-semibold ring-1 ring-inset transition ${
        selected ? 'bg-brand-50 text-brand-800 ring-2 ring-brand' : 'bg-white text-ink-800 ring-ink-200 hover:ring-ink-400'
      }`}
    >
      {label}
    </button>
  );

  const wordy = CONDITION_KEYS.some((key) => wordCount(conditions[key]) > MAX_WORDS);
  const preview = [paidLabel(offer.payPeriod), offer.priceHeldDays && `Price held ${offer.priceHeldDays} days`, `${returnLabel(Number(fee) || 0)} return`].filter(Boolean);

  return (
    <form onSubmit={save} className="card space-y-6 p-5 sm:p-6">
      <div>
        <h2 className="text-lg font-bold text-ink-1000">What customers see next to its prices</h2>
        <p className="mt-1 text-sm text-ink-600">Customers compare these between recyclers, so check them with {name} first. They are saved with every order.</p>
      </div>

      <fieldset className={`rounded-2xl p-4 ring-1 ring-inset ${offer.payPeriod ? 'ring-ink-200' : 'bg-brand-50 ring-brand'}`}>
        <legend className="sr-only">Pay period</legend>
        <h3 aria-hidden="true" className="font-bold text-ink-1000">
          Pay period
        </h3>
        <p className="mb-3 mt-0.5 text-sm text-ink-600">
          How soon {name} pays once the phone is checked. Customers see it on every phone page, at checkout and on their order.
          {!offer.payPeriod && <span className="font-semibold text-brand-800"> Not set yet.</span>}
        </p>
        <div className="flex flex-wrap gap-2">
          {(Object.keys(PAY_PERIODS) as PayPeriod[]).map((period) =>
            choice(offer.payPeriod === period, PAY_PERIODS[period], () => setOffer({ ...offer, payPeriod: period })),
          )}
        </div>
      </fieldset>

      <fieldset>
        <legend className="mb-2 text-sm font-medium text-ink-800">How long the price is held after the order</legend>
        <div className="flex flex-wrap gap-2">
          {PRICE_HELD_DAYS.map((days) => choice(offer.priceHeldDays === days, `${days} days`, () => setOffer({ ...offer, priceHeldDays: days })))}
        </div>
      </fieldset>

      <div className="grid gap-6 sm:grid-cols-2">
        <Field label="Return fee" hint="What it charges to send a phone back when the customer turns down a revised offer. 0 means free.">
          <span className="relative block max-w-40">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-ink-500">£</span>
            <input type="number" min="0" max="100" step="0.01" required value={fee} onChange={(event) => setFee(event.target.value)} className="panel-input w-full pl-7" />
          </span>
        </Field>
        <fieldset>
          <legend className="mb-1.5 text-sm font-medium text-ink-800">Free postage it offers</legend>
          {[
            ['postageLabel', 'A label the customer prints'],
            ['postagePack', 'A postage pack sent to the customer'],
          ].map(([key, label]) => (
            <label key={key} className="flex cursor-pointer items-center gap-3 py-1.5 text-sm text-ink-800">
              <input
                type="checkbox"
                checked={Boolean(offer[key as 'postageLabel' | 'postagePack'])}
                onChange={(event) => setOffer({ ...offer, [key]: event.target.checked })}
                className="h-4 w-4 accent-brand"
              />
              {label}
            </label>
          ))}
        </fieldset>
      </div>

      <fieldset className="border-t border-ink-200 pt-5">
        <legend className="sr-only">What each condition means</legend>
        <h3 aria-hidden="true" className="font-bold text-ink-1000">
          What each condition means
        </h3>
        <p className="mt-1 text-sm text-ink-600">
          In {name}’s own words, up to {MAX_WORDS} each. Leave a box empty to use our standard wording, shown in grey.
        </p>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          {CONDITION_KEYS.map((key) => {
            const label = `${key[0].toUpperCase()}${key.slice(1)}`;
            return (
              <label key={key} className="block">
                <span className="mb-1.5 flex items-baseline justify-between gap-3 text-sm font-medium text-ink-800">
                  {label}
                  <Words text={conditions[key]} />
                </span>
                <textarea
                  rows={4}
                  maxLength={MAX_CONDITION_TEXT}
                  value={conditions[key]}
                  placeholder={conditionMeaning(meanings, key)}
                  onChange={(event) => setConditions({ ...conditions, [key]: event.target.value })}
                  className="panel-input w-full resize-y leading-relaxed"
                />
              </label>
            );
          })}
        </div>
      </fieldset>

      <div className="flex flex-wrap items-center justify-between gap-4 border-t border-ink-200 pt-5">
        <p className="text-sm text-ink-600">
          Customers see: <span className="font-semibold text-ink-1000">{preview.join(' · ') || 'Choose the options above'}</span>
        </p>
        {wordy && <p className="w-full text-sm font-semibold text-red-600">Keep each condition to {MAX_WORDS} words or fewer.</p>}
        <button type="submit" disabled={saving || wordy || !offer.payPeriod || !offer.priceHeldDays} className="panel-btn panel-btn-primary">
          {saving && <Loader2 aria-hidden="true" className="h-4 w-4 animate-spin" />}
          Save payment details
        </button>
      </div>
    </form>
  );
}
