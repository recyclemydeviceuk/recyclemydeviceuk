import { Info } from 'lucide-react';
import { conditionText, RecyclerOffer } from '../../data/offer';

interface ConditionNoteProps {
  condition: string;
  /** The recycler whose offer is chosen. Left out when nobody is buying. */
  recycler?: { name: string; offer?: RecyclerOffer; hasTerms?: boolean };
  onReadTerms: () => void;
}

/** "What counts as Good?" under the condition buttons, in the chosen recycler's words when it wrote its own. */
export default function ConditionNote({ condition, recycler, onReadTerms }: ConditionNoteProps) {
  const { own, text } = conditionText(recycler?.offer, condition);
  if (!text) return null;
  const terms = recycler?.hasTerms && (
    <button type="button" onClick={onReadTerms} className="font-semibold text-brand-700 underline underline-offset-2 hover:text-brand-800">
      {recycler.name}’s terms
    </button>
  );
  return (
    <div className="mt-4 rounded-2xl bg-ink-100 p-4" aria-live="polite">
      <p className="flex items-center gap-2 text-sm font-bold text-ink-1000">
        <Info aria-hidden="true" className="h-4 w-4 flex-shrink-0 text-brand-700" />
        What counts as {condition.toLowerCase()}?
      </p>
      <p className="mt-1.5 whitespace-pre-line text-sm leading-relaxed text-ink-700">{text}</p>
      {recycler && (own || terms) && (
        <p className="mt-2 text-xs leading-relaxed text-ink-600">
          {own ? `${recycler.name} checks phones against this. ` : ''}
          {terms ? <>See {terms} for full details.</> : null}
        </p>
      )}
    </div>
  );
}
