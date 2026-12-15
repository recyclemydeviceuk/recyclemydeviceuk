import { ReactNode } from 'react';

export interface PanelStat {
  label: string;
  value: ReactNode;
  onClick?: () => void;
}

/** One quiet row of numbers. Used in place of separate stat cards. */
export default function PanelStats({ items }: { items: PanelStat[] }) {
  return (
    <dl className="mb-8 flex flex-wrap gap-x-8 gap-y-5 md:gap-x-14">
      {items.map(({ label, value, onClick }) => (
        <div key={label} className="flex flex-col-reverse">
          <dt className="mt-1 text-sm text-night-400">
            {onClick ? (
              <button type="button" onClick={onClick} className="transition-colors hover:text-brand">
                {label}
              </button>
            ) : (
              label
            )}
          </dt>
          <dd className="font-display text-2xl font-bold text-white md:text-3xl">{value}</dd>
        </div>
      ))}
    </dl>
  );
}
