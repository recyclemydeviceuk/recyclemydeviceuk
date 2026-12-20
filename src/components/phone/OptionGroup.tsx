import { ChevronDown } from 'lucide-react';
import { ReactNode } from 'react';

interface OptionGroupProps {
  /** Radio group name, also used as the heading. */
  title: string;
  /** A short line under the heading, such as where to find the storage size. */
  help?: ReactNode;
  options: string[];
  value: string;
  onChange: (value: string) => void;
  /** Shown under the buttons or dropdown. */
  note?: ReactNode;
  /** A small icon before each option's name, and inside the dropdown for the chosen one. */
  icon?: (option: string) => ReactNode;
  /** Buttons, a dropdown, or a dropdown on phones with buttons on wide screens. */
  control?: 'buttons' | 'select' | 'select-on-phones';
}

/**
 * One choice on the phone page. On phones it sits centred in the options card, on wide screens it lines up on the left.
 * The buttons are real radio buttons and the dropdown is a native select, so the keyboard and screen readers work with both.
 */
export default function OptionGroup({ title, help, options, value, onChange, note, icon, control = 'buttons' }: OptionGroupProps) {
  const buttons = control !== 'select';
  const select = control !== 'buttons';

  return (
    <fieldset className="min-w-0 text-center lg:text-left">
      <legend className="sr-only">{title}</legend>
      <p aria-hidden="true" className="text-base font-bold text-ink-1000 lg:text-xl">
        {title}
      </p>
      {help && <p className="mt-1 text-xs text-ink-600 lg:text-sm">{help}</p>}

      {buttons && (
        <div className={`mt-3 flex-wrap justify-center gap-2 lg:justify-start xl:gap-2.5 ${select ? 'hidden lg:flex' : 'flex'}`}>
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
                className={`inline-flex h-11 min-w-[4.25rem] items-center justify-center gap-1.5 rounded-xl border border-ink-200 bg-white text-sm font-semibold text-ink-1000 transition-colors duration-150 hover:border-brand active:scale-[0.97] peer-checked:border-brand peer-checked:bg-brand peer-checked:text-white peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-brand motion-reduce:transition-none lg:h-12 lg:text-[0.9375rem] xl:min-w-[6rem] xl:text-base ${
                  icon ? 'pl-3 pr-3.5 xl:pl-3.5 xl:pr-4' : 'px-3.5 xl:px-4'
                }`}
              >
                {icon && (
                  <span className="flex text-brand-700 group-has-[:checked]:text-white [&_svg]:h-4 [&_svg]:w-4 xl:[&_svg]:h-5 xl:[&_svg]:w-5">
                    {icon(option)}
                  </span>
                )}
                {option}
              </span>
            </label>
          ))}
        </div>
      )}

      {select && (
        <div className={`relative mx-auto mt-3 w-full max-w-[17rem] lg:mx-0 lg:max-w-sm ${buttons ? 'lg:hidden' : ''}`}>
          {icon && (
            <span className="pointer-events-none absolute left-3.5 top-1/2 flex -translate-y-1/2 text-brand-700 [&_svg]:h-5 [&_svg]:w-5">
              {icon(value)}
            </span>
          )}
          {/* 16px text, so iPhones don't zoom in when it opens */}
          <select
            value={value}
            onChange={(event) => onChange(event.target.value)}
            aria-label={title}
            className={`h-12 w-full cursor-pointer appearance-none rounded-xl border border-ink-200 bg-white pr-10 text-base font-semibold text-ink-1000 transition-colors hover:border-brand focus:border-brand focus:outline-none focus:ring-4 focus:ring-brand-100 ${
              icon ? 'pl-11' : 'pl-4'
            }`}
          >
            {options.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
          <ChevronDown aria-hidden="true" className="pointer-events-none absolute right-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-ink-600" />
        </div>
      )}

      {note}
    </fieldset>
  );
}
