import { PointerEvent } from 'react';
import Choice, { PickerProps } from './Choice';

/** A storage bar that fills up. Tap a size or drag along it. */
export default function StoragePicker({ options, value, onChange }: PickerProps) {
  const chosen = options.indexOf(value);

  const pickUnder = (event: PointerEvent<HTMLDivElement>) => {
    const { left, width } = event.currentTarget.getBoundingClientRect();
    const index = Math.floor(((event.clientX - left) / width) * options.length);
    const option = options[Math.min(options.length - 1, Math.max(0, index))];
    if (option !== value) onChange(option);
  };

  return (
    <Choice title="Storage">
      <div
        onPointerDown={(event) => {
          event.currentTarget.setPointerCapture(event.pointerId);
          pickUnder(event);
        }}
        onPointerMove={(event) => event.currentTarget.hasPointerCapture(event.pointerId) && pickUnder(event)}
        className="relative flex h-20 cursor-grab touch-pan-y select-none overflow-hidden rounded-3xl bg-ink-100 ring-brand-200 active:cursor-grabbing has-[:focus-visible]:ring-4 lg:h-28"
      >
        <span
          aria-hidden="true"
          style={{ width: `${((chosen + 1) / options.length) * 100}%` }}
          className="absolute inset-y-0 left-0 rounded-3xl bg-brand transition-[width] duration-500 ease-spring motion-reduce:transition-none"
        >
          <span className="absolute right-2 top-1/2 h-8 w-1 -translate-y-1/2 rounded-full bg-white" />
        </span>
        {options.map((option, index) => (
          <label
            key={option}
            className={`relative flex flex-1 cursor-[inherit] items-center justify-center pr-3 text-sm font-bold transition-colors duration-300 ${
              index <= chosen ? 'text-white' : 'text-ink-600 hover:text-ink-1000'
            }`}
          >
            <input type="radio" name="storage" value={option} checked={option === value} onChange={() => onChange(option)} className="sr-only" />
            {option}
          </label>
        ))}
      </div>
    </Choice>
  );
}
