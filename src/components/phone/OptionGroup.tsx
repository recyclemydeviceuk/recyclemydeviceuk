import { Check } from 'lucide-react';

interface OptionGroupProps {
  /** Radio group name, also used as the heading. */
  title: string;
  /** One short line about the chosen option, shown beside the heading. */
  hint?: string;
  options: string[];
  value: string;
  onChange: (value: string) => void;
  /** Most buttons in a row. */
  columns: number;
  /** A second line under each option, such as its price. */
  detail?: (option: string) => string;
  /** A short note under the buttons. */
  note?: string;
}

/** A row of plain option buttons. They are real radio buttons, so the arrow keys and screen readers work too. */
export default function OptionGroup({ title, hint, options, value, onChange, columns, detail, note }: OptionGroupProps) {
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
              className={`flex flex-col items-center justify-center rounded-xl bg-white px-1 text-center ring-1 ring-inset ring-ink-200 transition duration-150 hover:ring-ink-400 active:scale-[0.97] peer-checked:bg-brand-50 peer-checked:ring-2 peer-checked:ring-brand peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-brand ${
                detail ? 'h-16' : 'h-12'
              }`}
            >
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
      {note && <p className="mt-3 text-xs text-ink-600">{note}</p>}
    </fieldset>
  );
}
