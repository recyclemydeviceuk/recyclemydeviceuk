import { conditionText } from '../../data/offer';

/** A small "What counts as good?" note under the condition buttons, in our standard wording. Each offer row shows a recycler's own wording. */
export default function ConditionNote({ condition }: { condition: string }) {
  const { text } = conditionText(undefined, condition);
  if (!text) return null;
  return (
    <p className="mt-3 rounded-xl bg-ink-100 px-3.5 py-2.5 text-xs leading-relaxed text-ink-700" aria-live="polite">
      <span className="font-semibold text-ink-1000">What counts as {condition.toLowerCase()}? </span>
      {text}
    </p>
  );
}
