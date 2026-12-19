import { ReactNode } from 'react';

interface OptionGroupProps {
  /** Radio group name, also used as the heading. */
  title: string;
  /** One short line about the chosen option, shown beside the heading. */
  hint?: ReactNode;
  options: string[];
  value: string;
  onChange: (value: string) => void;
  /** Shown under the buttons. */
  note?: ReactNode;
  /** A small icon before each option's name. */
  icon?: (option: string) => ReactNode;
}

/** A row of small pill buttons. They are real radio buttons, so the arrow keys and screen readers work too. */
export default function OptionGroup({ title, hint, options, value, onChange, note, icon }: OptionGroupProps) {
  return (
    <fieldset className="min-w-0">
      <legend className="sr-only">{title}</legend>
      <div className="mb-2.5 flex items-baseline justify-between gap-3">
        <span aria-hidden="true" className="text-sm font-semibold text-ink-1000">
          {title}
        </span>
        {hint && <span className="text-right text-xs text-ink-600">{hint}</span>}
      </div>
      <div className="flex flex-wrap gap-2">
        {options.map((option) => (
          <label key={option} className="group cursor-pointer">
            <input
              type="radio"
              name={title.toLowerCase()}
              value={option}
              checked={option === value}
              onChange={() => onChange(option)}
              className="peer sr-only"
            />
            <span
              className={`inline-flex h-10 items-center gap-1.5 rounded-full border border-ink-200 bg-white text-sm font-semibold text-ink-1000 transition-colors duration-150 hover:border-brand active:scale-[0.97] peer-checked:border-brand peer-checked:bg-brand peer-checked:text-white peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-brand motion-reduce:transition-none ${
                icon ? 'pl-3 pr-4' : 'px-4'
              }`}
            >
              {icon && (
                <span className="flex text-brand-700 group-has-[:checked]:text-white [&_svg]:h-4 [&_svg]:w-4">{icon(option)}</span>
              )}
              {option}
            </span>
          </label>
        ))}
      </div>
      {note}
    </fieldset>
  );
}
