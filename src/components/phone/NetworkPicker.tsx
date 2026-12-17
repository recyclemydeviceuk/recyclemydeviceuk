import { UNLOCKED } from '../../seo/prices';
import Choice, { PickerProps } from './Choice';

function Sim({ unlocked }: { unlocked: boolean }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 48 62" fill="none" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" className="w-full max-w-12">
      <path
        d="M9 1.5h22.5L46.5 16v37.5a7 7 0 0 1-7 7H9a7 7 0 0 1-7-7v-45a7 7 0 0 1 7-7Z"
        className="fill-white stroke-ink-300 transition-colors duration-200 group-hover:stroke-brand group-has-[:checked]:fill-brand group-has-[:checked]:stroke-brand"
      />
      <g className="stroke-ink-400 transition-colors duration-200 group-has-[:checked]:stroke-white">
        {unlocked ? (
          <>
            <rect x="14" y="31" width="20" height="16" rx="4" />
            <path d="M18 31v-4.5a6 6 0 0 1 11.5-2.5" />
          </>
        ) : (
          <>
            <rect x="12" y="26" width="24" height="22" rx="5" />
            <path d="M12 37h8m8 0h8M20 26v22m8-22v22" />
          </>
        )}
      </g>
    </svg>
  );
}

/** One SIM card for each network. The chosen one pops up. */
export default function NetworkPicker({ options, value, onChange }: PickerProps) {
  return (
    <Choice title="Network" hint={value === UNLOCKED ? 'Works with any SIM' : `Locked to ${value}`}>
      <div className="grid gap-x-2 gap-y-4 lg:h-28 lg:content-center" style={{ gridTemplateColumns: `repeat(${Math.min(options.length, 5)}, minmax(0, 1fr))` }}>
        {options.map((option) => (
          <label key={option} className="group flex cursor-pointer flex-col items-center gap-2.5">
            <input type="radio" name="network" value={option} checked={option === value} onChange={() => onChange(option)} className="sr-only" />
            <span className="flex w-full justify-center rounded-xl ring-brand-200 transition-transform duration-500 ease-spring group-hover:-translate-y-1 group-has-[:checked]:-translate-y-2 group-has-[:focus-visible]:ring-4 motion-reduce:transition-none">
              <Sim unlocked={option === UNLOCKED} />
            </span>
            <span className="max-w-full text-center text-[11px] font-medium leading-tight text-ink-600 group-has-[:checked]:font-bold group-has-[:checked]:text-ink-1000 sm:text-xs lg:text-[11px] xl:text-xs">
              {option}
            </span>
          </label>
        ))}
      </div>
    </Choice>
  );
}
