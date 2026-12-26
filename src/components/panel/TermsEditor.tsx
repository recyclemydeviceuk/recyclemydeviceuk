import { ArrowDown, ArrowUp, Eye, Plus, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { ConditionMeanings, MAX_WORDS, RecyclerOffer, RecyclerTerms, SavedTerms, TermsSection, wordCount } from '../../data/offer';
import { adminAPI } from '../../services/api';
import { ApiResult } from '../../services/apiTypes';
import { errorText, shortDate } from '../../utils/format';
import RecyclerTermsView from '../RecyclerTermsView';
import Modal, { ConfirmModal } from './Modal';
import { useNotice } from './Notice';
import Words from './Words';

/** Headings most recyclers need, each with a prompt for what to say. */
const SUGGESTED: { heading: string; hint: string }[] = [
  { heading: 'Your price and how long we hold it', hint: 'How many days the price is held after ordering, and what happens if the phone arrives later.' },
  { heading: 'Checking your phone', hint: 'What is checked (screen, battery, buttons, cameras) and how soon after it arrives.' },
  { heading: 'If your phone isn’t as described', hint: 'How a revised offer is made, how long the customer has to answer, and what happens if they don’t.' },
  { heading: 'Getting paid', hint: 'How and when customers are paid once the phone is accepted.' },
  { heading: 'Sending your phone back', hint: 'When a phone is returned, how it is posted and whether there is a fee.' },
  { heading: 'Locked, lost or stolen phones', hint: 'What happens to phones that are iCloud or Google locked, blocked or reported lost or stolen.' },
  { heading: 'Your data', hint: 'How phones are wiped and what happens to anything left on them.' },
];

const hintFor = (heading: string) => SUGGESTED.find((item) => item.heading === heading)?.hint || 'Write what customers need to know.';

interface TermsEditorProps {
  id: string;
  name: string;
  saved: RecyclerTerms | null;
  offer: RecyclerOffer;
  meanings?: ConditionMeanings;
  history: SavedTerms['history'];
  onPublished: (terms: RecyclerTerms) => void;
}

/** A recycler's own terms, section by section. An admin publishes them when the recycler asks. */
export default function TermsEditor({ id, name, saved, offer, meanings, history, onPublished }: TermsEditorProps) {
  const notify = useNotice();
  const [sections, setSections] = useState<TermsSection[]>(saved?.sections || []);
  const [previewing, setPreviewing] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);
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
      const response = (await adminAPI.recyclers.publishTerms(id, sections)) as ApiResult<RecyclerTerms>;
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
          <h2 className="text-lg font-bold text-ink-1000">Terms and conditions</h2>
          <p className="mt-1 text-sm text-ink-600">
            {saved
              ? `Version ${saved.version}, published ${shortDate(saved.publishedAt)}. Customers read these before they choose ${name}, and agree to them when they order.`
              : 'Not published yet. Until then, customers only see our site terms.'}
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
          <p className="mt-1 text-sm text-ink-600">Paste {name}’s words under each one. Remove or rename any it doesn’t need.</p>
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
            Up to {MAX_WORDS} words under each heading, so customers can read them in the listing. Start a line with “- ” to make a list.
          </p>
          {wordy && <p className="text-sm font-semibold text-red-600">Shorten the sections over {MAX_WORDS} words before you publish.</p>}
        </div>
        <button type="button" onClick={() => setConfirming(true)} disabled={!changed || !ready} className="panel-btn panel-btn-primary">
          Publish terms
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
        <ConfirmModal title={`Publish ${name}’s terms?`} confirmLabel="Publish" busy={busy} onClose={() => setConfirming(false)} onConfirm={publish}>
          Customers see them straight away, and everyone who orders from now on agrees to this version. Orders already placed keep the version their
          customer agreed to.
        </ConfirmModal>
      )}
    </section>
  );
}
