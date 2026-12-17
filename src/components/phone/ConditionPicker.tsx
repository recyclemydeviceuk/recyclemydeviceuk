import { CONDITION_MEANING, Condition, pounds } from '../../seo/prices';
import Choice, { PickerProps } from './Choice';

/** What each condition looks like. These lines draw themselves when the condition is chosen. */
const WEAR: Record<string, string[]> = {
  New: ['M15 34l13-13', 'M15 46l26-26'],
  Good: ['M33 60l7-9', 'M14 24l4-5'],
  Poor: ['M12 22l12 9', 'M30 18l11 14', 'M14 52l9-12', 'M27 50l14 8', 'M13 70l12-7', 'M34 76l7-12', 'M22 80l6-5'],
  Broken: ['M35 27L22 8', 'M35 27L48 17', 'M35 27L8 36', 'M35 27l13 12', 'M35 27L27 56L12 72', 'M27 56l21 10', 'M27 56l5 35', 'M24 20l-5 12l10 12l14-3'],
};

function WornPhone({ condition }: { condition: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 56 98" fill="none" strokeLinecap="round" strokeLinejoin="round" className="h-full">
      <rect
        x="3"
        y="3"
        width="50"
        height="92"
        rx="11"
        strokeWidth="2.5"
        className="fill-white stroke-ink-300 transition-colors duration-200 group-hover:stroke-brand group-has-[:checked]:fill-brand group-has-[:checked]:stroke-brand"
      />
      <path d="M24 11h8" strokeWidth="3" className="stroke-ink-300 group-has-[:checked]:stroke-white" />
      <g strokeWidth="1.8" className="stroke-ink-400 transition-colors duration-200 group-has-[:checked]:stroke-white">
        {(WEAR[condition] || []).map((line) => (
          <path key={line} d={line} pathLength="1" className="wear" />
        ))}
      </g>
    </svg>
  );
}

interface ConditionPickerProps extends PickerProps {
  /** The best price for each condition, with everything else as chosen. */
  priceOf: (condition: string) => number;
}

/** One phone for each condition, with the wear drawn on it and what it would fetch. */
export default function ConditionPicker({ options, value, onChange, priceOf }: ConditionPickerProps) {
  return (
    <Choice title="Condition" hint={CONDITION_MEANING[value as Condition]}>
      <div className="grid gap-2 lg:h-28" style={{ gridTemplateColumns: `repeat(${Math.min(options.length, 4)}, minmax(0, 1fr))` }}>
        {options.map((option) => {
          const price = priceOf(option);
          return (
            <label key={option} className="group flex cursor-pointer flex-col items-center">
              <input type="radio" name="condition" value={option} checked={option === value} onChange={() => onChange(option)} className="sr-only" />
              <span className="h-[4.5rem] rounded-xl ring-brand-200 transition-transform duration-500 ease-spring group-hover:-rotate-6 group-has-[:checked]:-translate-y-1 group-has-[:checked]:rotate-0 group-has-[:focus-visible]:ring-4 motion-reduce:transition-none">
                <WornPhone condition={option} />
              </span>
              <span className="mt-1.5 text-xs font-medium text-ink-600 group-has-[:checked]:font-bold group-has-[:checked]:text-ink-1000">{option}</span>
              <span className="text-xs tabular-nums text-ink-600">{price ? pounds(price) : 'No offers'}</span>
            </label>
          );
        })}
      </div>
    </Choice>
  );
}
