import { ReactNode } from 'react';

interface ChoiceProps {
  title: string;
  /** One short line about what is selected. */
  hint?: string;
  children: ReactNode;
}

/** One question about the phone. The options inside are radio buttons, so the arrow keys work too. */
export default function Choice({ title, hint, children }: ChoiceProps) {
  return (
    <fieldset className="min-w-0 px-5 py-6 sm:px-6 lg:py-7">
      <legend className="sr-only">{title}</legend>
      <div className="mb-4 flex items-baseline justify-between gap-3">
        <span aria-hidden="true" className="font-bold text-ink-1000">
          {title}
        </span>
        {hint && <span className="text-right text-xs text-ink-600">{hint}</span>}
      </div>
      {children}
    </fieldset>
  );
}

export interface PickerProps {
  options: string[];
  value: string;
  onChange: (value: string) => void;
}
