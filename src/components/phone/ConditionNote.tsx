import { Info } from 'lucide-react';
import { conditionMeaning } from '../../data/offer';
import { useCurrentPage } from '../../seo/pageData';

/** "What counts as working?" under the condition choice, in the wording from the panel. Each offer row shows a recycler's own wording. */
export default function ConditionNote({ condition }: { condition: string }) {
  const text = conditionMeaning(useCurrentPage().site?.conditions, condition);
  if (!text) return null;
  return (
    <div
      className="mt-5 text-left text-sm leading-relaxed text-ink-700 lg:mt-4 lg:rounded-xl lg:border lg:border-ink-200 lg:bg-white lg:px-4 lg:py-3"
      aria-live="polite"
    >
      <p className="flex items-center gap-1.5 font-semibold text-ink-1000">
        <Info aria-hidden="true" className="h-4 w-4 flex-shrink-0 text-brand-700" />
        What counts as {condition.toLowerCase()}?
      </p>
      <p className="mt-1">{text}</p>
    </div>
  );
}
