import { useState } from 'react';
import { conditionText, RecyclerOffer } from '../../data/offer';

interface ConditionNoteProps {
  condition: string;
  /** The recycler whose offer is chosen. Left out when nobody is buying. */
  recycler?: { name: string; offer?: RecyclerOffer; hasTerms?: boolean };
  onReadTerms: () => void;
}

// Longer than this and the note is cut to three lines, with a button to show the rest
const LONG = 150;

/** A small "What counts as good?" note under the condition buttons, in the chosen recycler's words when it wrote its own. */
export default function ConditionNote({ condition, recycler, onReadTerms }: ConditionNoteProps) {
  const [open, setOpen] = useState(false);
  const { own, text } = conditionText(recycler?.offer, condition);
  if (!text) return null;
  const long = text.length > LONG;
  const link = 'font-semibold text-brand-700 underline underline-offset-2 hover:text-brand-800';
  return (
    <div className="mt-3 rounded-xl bg-ink-100 px-3.5 py-2.5 text-xs leading-relaxed text-ink-700" aria-live="polite">
      <p className={`whitespace-pre-line ${long && !open ? 'line-clamp-3' : ''}`}>
        <span className="font-semibold text-ink-1000">What counts as {condition.toLowerCase()}? </span>
        {text}
      </p>
      {(long || (recycler && (own || recycler.hasTerms))) && (
        <p className="mt-1 flex flex-wrap gap-x-3 text-ink-500">
          {long && (
            <button type="button" onClick={() => setOpen(!open)} aria-expanded={open} className={link}>
              {open ? 'Less' : 'More'}
            </button>
          )}
          {recycler && own && <span>Set by {recycler.name}</span>}
          {recycler?.hasTerms && (
            <button type="button" onClick={onReadTerms} className={link}>
              {recycler.name}’s terms
            </button>
          )}
        </p>
      )}
    </div>
  );
}
