import { ArrowDown, ArrowUp, Eye, Loader2, Plus, Trash2 } from 'lucide-react';
import { FormEvent, useState } from 'react';
import Field from '../../components/panel/Field';
import Loading from '../../components/panel/Loading';
import Modal, { ConfirmModal } from '../../components/panel/Modal';
import { useNotice } from '../../components/panel/Notice';
import PanelPage from '../../components/panel/PanelPage';
import RecyclerTermsView from '../../components/RecyclerTermsView';
import { useRecycler } from '../../contexts/RecyclerContext';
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
  RecyclerTerms,
  returnLabel,
  TermsSection,
  wordCount,
} from '../../data/offer';
import { useLoad } from '../../hooks/useLoad';
import { recyclerAPI } from '../../services/api';
import { ApiResult } from '../../services/apiTypes';
import { errorText, shortDate } from '../../utils/format';

interface Saved {
  offer: RecyclerOffer;
  terms: RecyclerTerms | null;
  /** Our wording for each condition, from the admin. */
  conditions?: ConditionMeanings;
  history: { version: number; publishedAt: string }[];
}

/** Headings most recyclers need, each with a prompt for what to say. */
const SUGGESTED: { heading: string; hint: string }[] = [
  { heading: 'Your price and how long we hold it', hint: 'How many days the price is held after ordering, and what happens if the phone arrives later.' },
  { heading: 'Checking your phone', hint: 'What you check (screen, battery, buttons, cameras) and how soon after it arrives.' },
  { heading: 'If your phone isn’t as described', hint: 'How you make a revised offer, how long the customer has to answer, and what happens if they don’t.' },
  { heading: 'Getting paid', hint: 'How and when you pay once the phone is accepted.' },
  { heading: 'Sending your phone back', hint: 'When you return a phone, how it is posted and whether there is a fee.' },
  { heading: 'Locked, lost or stolen phones', hint: 'What you do with phones that are iCloud or Google locked, blocked or reported lost or stolen.' },
  { heading: 'Your data', hint: 'How you wipe phones and what you do with anything left on them.' },
];

/** "12/50 words", red once over the limit. */
function Words({ text }: { text: string }) {
  const count = wordCount(text);
  return (
    <span className={`text-xs font-normal tabular-nums ${count > MAX_WORDS ? 'font-semibold text-red-600' : 'text-ink-500'}`}>
      {count}/{MAX_WORDS} words
    </span>
  );
}

const hintFor = (heading: string) => SUGGESTED.find((item) => item.heading === heading)?.hint || 'Write what customers need to know.';

function OfferForm({ saved, meanings, onSaved }: { saved: RecyclerOffer; meanings?: ConditionMeanings; onSaved: (offer: RecyclerOffer) => void }) {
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
      const response = (await recyclerAPI.terms.saveOffer({ ...offer, returnFee: Number(fee), conditions })) as ApiResult<RecyclerOffer>;
      notify('Saved. Customers see this next to your prices.');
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
        <h2 className="text-lg font-bold text-ink-1000">What customers see next to your price</h2>
        <p className="mt-1 text-sm text-ink-600">Customers compare these between recyclers, so keep them true. They are saved with every order.</p>
      </div>

      <fieldset className={`rounded-2xl p-4 ring-1 ring-inset ${offer.payPeriod ? 'ring-ink-200' : 'bg-brand-50 ring-brand'}`}>
        <legend className="sr-only">Pay period</legend>
        <h3 aria-hidden="true" className="font-bold text-ink-1000">
          Pay period
        </h3>
        <p className="mb-3 mt-0.5 text-sm text-ink-600">
          How soon you pay once the phone is checked. Customers see it in your row on every phone page, at checkout and on their order.
          {!offer.payPeriod && <span className="font-semibold text-brand-800"> Choose one so customers can compare you.</span>}
        </p>
        <div className="flex flex-wrap gap-2">
          {(Object.keys(PAY_PERIODS) as PayPeriod[]).map((period) =>
            choice(offer.payPeriod === period, PAY_PERIODS[period], () => setOffer({ ...offer, payPeriod: period })),
          )}
        </div>
      </fieldset>

      <fieldset>
        <legend className="mb-2 text-sm font-medium text-ink-800">How long you hold your price after the order</legend>
        <div className="flex flex-wrap gap-2">
          {PRICE_HELD_DAYS.map((days) => choice(offer.priceHeldDays === days, `${days} days`, () => setOffer({ ...offer, priceHeldDays: days })))}
        </div>
      </fieldset>

      <div className="grid gap-6 sm:grid-cols-2">
        <Field label="Return fee" hint="What you charge to send a phone back when the customer turns down a revised offer. 0 means free.">
          <span className="relative block max-w-40">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-ink-500">£</span>
            <input type="number" min="0" max="100" step="0.01" required value={fee} onChange={(event) => setFee(event.target.value)} className="panel-input w-full pl-7" />
          </span>
        </Field>
        <fieldset>
          <legend className="mb-1.5 text-sm font-medium text-ink-800">Free postage you offer</legend>
          {[
            ['postageLabel', 'A label the customer prints'],
            ['postagePack', 'A postage pack you send them'],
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
        <legend className="sr-only">What each condition means to you</legend>
        <h3 aria-hidden="true" className="font-bold text-ink-1000">
          What each condition means to you
        </h3>
        <p className="mt-1 text-sm text-ink-600">
          Customers read this in your row on every phone page, and it is saved with every order. Up to {MAX_WORDS} words each. Leave a box empty
          to use our standard wording, shown in grey.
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
          Save
        </button>
      </div>
    </form>
  );
}

function TermsEditor({ saved, offer, meanings, history, onPublished }: { saved: RecyclerTerms | null; offer: RecyclerOffer; meanings?: ConditionMeanings; history: Saved['history']; onPublished: (terms: RecyclerTerms) => void }) {
  const notify = useNotice();
  const { profile } = useRecycler();
  const [sections, setSections] = useState<TermsSection[]>(saved?.sections || []);
  const [previewing, setPreviewing] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);
  const name = profile?.companyName || 'Your company';
  const changed = JSON.stringify(sections) !== JSON.stringify(saved?.sections || []);
  const wordy = sections.some(({ body }) => wordCount(body) > MAX_WORDS);
  const ready = sections.length > 0 && !wordy && sections.every(({ heading, body }) => heading.trim() && body.trim());

  const update = (index: number, change: Partial<TermsSection>) => setSections(sections.map((section, at) => (at === index ? { ...section, ...change } : section)));
  const move = (index: number, by: number) => {
    const next = [...sections];
    [next[index], next[index + by]] = [next[index + by], next[index]];
    setSections(next);
  };

  const publish = async () => {
    setBusy(true);
    try {
      const response = (await recyclerAPI.terms.publish(sections)) as ApiResult<RecyclerTerms>;
      if (response.data) {
        onPublished(response.data);
        setSections(response.data.sections);
      }
      notify('Published. Customers who order from now on agree to these terms.');
      setConfirming(false);
    } catch (failure) {
      notify(errorText(failure), 'error');
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="card space-y-5 p-5 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-ink-1000">Your terms and conditions</h2>
          <p className="mt-1 text-sm text-ink-600">
            {saved
              ? `Version ${saved.version}, published ${shortDate(saved.publishedAt)}. Customers read these before they choose you, and agree to them when they order.`
              : 'Not published yet. Until you publish, customers only see our site terms.'}
          </p>
        </div>
        <button type="button" onClick={() => setPreviewing(true)} disabled={!sections.length} className="panel-btn panel-btn-outline">
          <Eye aria-hidden="true" className="h-4 w-4" />
          Preview
        </button>
      </div>

      {sections.length === 0 && (
        <div className="rounded-2xl border border-dashed border-ink-300 p-6 text-center">
          <p className="font-semibold text-ink-1000">Start with the headings customers look for</p>
          <p className="mt-1 text-sm text-ink-600">You write the words under each one. Remove or rename any you don’t need.</p>
          <button type="button" onClick={() => setSections(SUGGESTED.map(({ heading }) => ({ heading, body: '' })))} className="panel-btn panel-btn-primary mt-4">
            Use suggested headings
          </button>
        </div>
      )}

      <ol className="space-y-4">
        {sections.map((section, index) => (
          <li key={index} className="rounded-2xl border border-ink-200 p-4">
            <div className="flex items-start gap-2">
              <span className="mt-2.5 flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-full bg-brand-100 text-xs font-bold text-brand-700">{index + 1}</span>
              <div className="min-w-0 flex-1 space-y-3">
                <input
                  aria-label={`Heading ${index + 1}`}
                  value={section.heading}
                  maxLength={120}
                  onChange={(event) => update(index, { heading: event.target.value })}
                  placeholder="Heading"
                  className="panel-input w-full font-semibold"
                />
                <span className="-mb-2 flex justify-end">
                  <Words text={section.body} />
                </span>
                <textarea
                  aria-label={`Text under ${section.heading || `heading ${index + 1}`}`}
                  rows={4}
                  maxLength={6000}
                  value={section.body}
                  onChange={(event) => update(index, { body: event.target.value })}
                  placeholder={hintFor(section.heading)}
                  className="panel-input w-full leading-relaxed"
                />
              </div>
              <div className="flex flex-col gap-1">
                <button type="button" onClick={() => move(index, -1)} disabled={index === 0} aria-label="Move up" className="rounded-lg p-1.5 text-ink-500 hover:bg-ink-100 disabled:opacity-30">
                  <ArrowUp className="h-4 w-4" />
                </button>
                <button type="button" onClick={() => move(index, 1)} disabled={index === sections.length - 1} aria-label="Move down" className="rounded-lg p-1.5 text-ink-500 hover:bg-ink-100 disabled:opacity-30">
                  <ArrowDown className="h-4 w-4" />
                </button>
                <button type="button" onClick={() => setSections(sections.filter((_, at) => at !== index))} aria-label="Remove this section" className="rounded-lg p-1.5 text-ink-500 hover:bg-red-50 hover:text-red-600">
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          </li>
        ))}
      </ol>

      <div className="flex flex-wrap items-center justify-between gap-4 border-t border-ink-200 pt-5">
        <div className="space-y-1">
          <button type="button" onClick={() => setSections([...sections, { heading: '', body: '' }])} disabled={sections.length >= 20} className="panel-link inline-flex items-center gap-1.5 text-sm">
            <Plus aria-hidden="true" className="h-4 w-4" />
            Add a section
          </button>
          <p className="text-xs text-ink-500">
            Up to {MAX_WORDS} words under each heading, so customers can read them in your row. Start a line with “- ” to make a list.
          </p>
          {wordy && <p className="text-sm font-semibold text-red-600">Shorten the sections over {MAX_WORDS} words before you publish.</p>}
        </div>
        <button type="button" onClick={() => setConfirming(true)} disabled={!changed || !ready} className="panel-btn panel-btn-primary">
          Publish
        </button>
      </div>
      {!ready && sections.length > 0 && <p className="text-right text-xs text-ink-500">Every section needs a heading and some text before you can publish.</p>}

      {history.length > 1 && (
        <p className="text-xs text-ink-500">
          Earlier versions: {history.slice(1).map(({ version, publishedAt }) => `version ${version} (${shortDate(publishedAt)})`).join(', ')}. Each order keeps the version its customer agreed to.
        </p>
      )}

      {previewing && (
        <Modal title={`${name}’s terms`} onClose={() => setPreviewing(false)} wide>
          <RecyclerTermsView
            name={name}
            offer={offer}
            conditions={meanings}
            terms={{ version: (saved?.version || 0) + (changed ? 1 : 0), publishedAt: new Date().toISOString(), sections: sections.filter(({ heading, body }) => heading || body) }}
          />
        </Modal>
      )}
      {confirming && (
        <ConfirmModal title="Publish your terms?" confirmLabel="Publish" busy={busy} onClose={() => setConfirming(false)} onConfirm={publish}>
          Customers see them straight away, and everyone who orders from now on agrees to this version. Orders already placed keep the version their
          customer agreed to.
        </ConfirmModal>
      )}
    </section>
  );
}

export default function RecyclerTermsPage() {
  const { data, setData, error, reload } = useLoad<Saved>(recyclerAPI.terms.get);

  return (
    <PanelPage title="Terms & Payment" subtitle="How fast you pay, how long you hold a price, and the terms customers agree to">
      {data ? (
        <>
          {!data.offer.payPeriod && (
            <p className="rounded-2xl bg-brand-50 px-4 py-3 text-sm font-medium text-brand-800">
              Set your pay period and price hold below. Customers look for these when they choose who to sell to.
            </p>
          )}
          <OfferForm saved={data.offer} meanings={data.conditions} onSaved={(offer) => setData({ ...data, offer })} />
          <TermsEditor
            saved={data.terms}
            offer={data.offer}
            meanings={data.conditions}
            history={data.history}
            onPublished={(terms) => setData({ ...data, terms, history: [{ version: terms.version, publishedAt: terms.publishedAt }, ...data.history.filter(({ version }) => version !== terms.version)] })}
          />
        </>
      ) : (
        <Loading error={error} onRetry={reload} />
      )}
    </PanelPage>
  );
}
