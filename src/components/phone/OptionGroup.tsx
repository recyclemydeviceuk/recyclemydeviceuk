import { Check } from 'lucide-react';
import { ReactNode } from 'react';

interface OptionGroupProps {
  /** Radio group name, also used as the heading. */
  title: string;
  /** One short line about the chosen option, shown beside the heading. */
  hint?: ReactNode;
  options: string[];
  value: string;
  onChange: (value: string) => void;
  /** Most buttons in a row. */
  columns: number;
  /** A second line under each option, such as its price. */
  detail?: (option: string) => string;
  /** A short note under the buttons, or a box of its own. */
  note?: ReactNode;
  /** A small icon above each option's name. */
  icon?: (option: string) => ReactNode;
}

/** A row of plain option buttons. They are real radio buttons, so the arrow keys and screen readers work too. */
export default function OptionGroup({ title, hint, options, value, onChange, columns, detail, note, icon }: OptionGroupProps) {
  const height = icon ? (detail ? 'h-[5.75rem]' : 'h-[4.75rem]') : detail ? 'h-16' : 'h-12';
  return (
    <fieldset className="min-w-0 px-5 py-6 sm:px-6">
      <legend className="sr-only">{title}</legend>
      <div className="mb-3 flex items-baseline justify-between gap-3">
        <span aria-hidden="true" className="font-bold text-ink-1000">
          {title}
        </span>
        {hint && <span className="text-right text-xs text-ink-600">{hint}</span>}
      </div>
      <div className="grid gap-2" style={{ gridTemplateColumns: `repeat(${Math.min(options.length, columns)}, minmax(0, 1fr))` }}>
        {options.map((option) => (
          <label key={option} className="group relative cursor-pointer">
            <input
              type="radio"
              name={title.toLowerCase()}
              value={option}
              checked={option === value}
              onChange={() => onChange(option)}
              className="peer sr-only"
            />
            <span
              className={`flex flex-col items-center justify-center rounded-xl bg-white px-1 text-center ring-1 ring-inset ring-ink-200 transition duration-150 hover:ring-ink-400 active:scale-[0.97] peer-checked:bg-brand-50 peer-checked:ring-2 peer-checked:ring-brand peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-brand ${height}`}
            >
              {icon && (
                <span className="mb-1.5 flex h-9 w-9 items-center justify-center rounded-full bg-ink-100 text-ink-700 transition-colors duration-200 group-hover:bg-ink-200 group-has-[:checked]:bg-brand group-has-[:checked]:text-white motion-reduce:transition-none">
                  {icon(option)}
                </span>
              )}
              <span className="text-sm font-semibold text-ink-1000">{option}</span>
              {detail && <span className="mt-0.5 text-xs tabular-nums text-ink-600 group-has-[:checked]:text-brand-700">{detail(option)}</span>}
            </span>
            <span
              aria-hidden="true"
              className="absolute -right-1.5 -top-1.5 flex h-5 w-5 scale-0 items-center justify-center rounded-full bg-brand text-white transition-transform duration-200 peer-checked:scale-100 motion-reduce:transition-none"
            >
              <Check className="h-3 w-3" strokeWidth={3} />
            </span>
          </label>
        ))}
      </div>
      {typeof note === 'string' ? <p className="mt-3 text-xs text-ink-600">{note}</p> : note}
    </fieldset>
  );
}
