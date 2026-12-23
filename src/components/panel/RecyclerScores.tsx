import { Loader2 } from 'lucide-react';
import { FormEvent, useState } from 'react';
import { OutsideRating, RecycleScore } from '../../seo/prices';
import { adminAPI } from '../../services/api';
import { countLabel } from '../../services/reviews';
import { errorText } from '../../utils/format';
import Stars from '../Stars';
import Field from './Field';
import Modal from './Modal';
import { useNotice } from './Notice';

export interface ScoredRecycler {
  _id: string;
  companyName: string;
  /** From approved reviews on our own site. */
  score?: RecycleScore | null;
  outsideRating?: OutsideRating | null;
}

/** Stars with the number beside them, or a note that there are none yet. */
export function ScoreText({ score, source, url, none }: { score?: RecycleScore | null; source?: string; url?: string; none: string }) {
  if (!score) return <span className="text-sm text-ink-500">{none}</span>;
  const from = `${countLabel(score.count)}${source ? ` on ${source}` : ''}`;
  return (
    <span className="block whitespace-nowrap">
      <span className="flex items-center gap-2">
        <Stars rating={score.average} />
        <span className="text-sm font-semibold text-ink-1000">{score.average.toFixed(1)}</span>
      </span>
      <span className="mt-0.5 block text-xs text-ink-500">
        {url ? (
          <a href={url} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2 hover:text-brand-700">
            {from}
          </a>
        ) : (
          from
        )}
      </span>
    </span>
  );
}

/** Adds, changes or removes the score a recycler has on Google, Trustpilot or another public review site. */
export function OutsideRatingModal({ recycler, onClose, onSaved }: { recycler: ScoredRecycler; onClose: () => void; onSaved: () => void }) {
  const notify = useNotice();
  const saved = recycler.outsideRating;
  const [source, setSource] = useState(saved?.source || 'Google');
  const [average, setAverage] = useState(saved ? String(saved.average) : '');
  const [count, setCount] = useState(saved ? String(saved.count) : '');
  const [url, setUrl] = useState(saved?.url || '');
  const [busy, setBusy] = useState(false);

  const send = async (rating: OutsideRating | null) => {
    setBusy(true);
    try {
      await adminAPI.recyclers.setRating(recycler._id, rating);
      notify(rating ? 'Saved. It’s on the website now.' : 'Removed from the website');
      onSaved();
    } catch (error) {
      notify(errorText(error), 'error');
      setBusy(false);
    }
  };

  const save = (event: FormEvent) => {
    event.preventDefault();
    send({ source: source.trim(), average: Number(average), count: Number(count), url: url.trim() });
  };

  return (
    <Modal
      title={`${recycler.companyName}’s score`}
      onClose={onClose}
      footer={
        <>
          {saved && (
            <button type="button" disabled={busy} onClick={() => send(null)} className="panel-btn panel-btn-outline">
              Remove
            </button>
          )}
          <button type="submit" form="outside-rating" disabled={busy} className="panel-btn panel-btn-primary">
            {busy && <Loader2 aria-hidden="true" className="h-4 w-4 animate-spin" />}
            Save
          </button>
        </>
      }
    >
      <form id="outside-rating" onSubmit={save} className="space-y-4">
        <p className="text-sm text-ink-700">
          Copy the score exactly as the review site shows it today. Customers see it next to {recycler.companyName}’s prices, with a link so
          they can check it.
        </p>
        <Field label="Review site">
          <input data-first value={source} onChange={(event) => setSource(event.target.value)} list="review-sites" required maxLength={30} className="panel-input w-full" />
        </Field>
        <datalist id="review-sites">
          {['Google', 'Trustpilot', 'Reviews.io', 'Feefo'].map((name) => (
            <option key={name} value={name} />
          ))}
        </datalist>
        <div className="grid grid-cols-2 gap-4">
          <Field label="Score out of 5">
            <input type="number" min={1} max={5} step={0.1} required value={average} onChange={(event) => setAverage(event.target.value)} placeholder="4.6" className="panel-input w-full" />
          </Field>
          <Field label="Number of reviews">
            <input type="number" min={1} step={1} required value={count} onChange={(event) => setCount(event.target.value)} placeholder="120" className="panel-input w-full" />
          </Field>
        </div>
        <Field label="Link to the reviews">
          <input type="url" required pattern="https://.+" title="A link starting with https://" value={url} onChange={(event) => setUrl(event.target.value)} maxLength={500} placeholder="https://" className="panel-input w-full" />
        </Field>
      </form>
    </Modal>
  );
}
