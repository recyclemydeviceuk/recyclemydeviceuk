import { ReactNode } from 'react';

/** Label and value rows for the detail pages. Empty values are left out. */
export default function PanelDetails({ items }: { items: { label: string; value: ReactNode }[] }) {
  return (
    <dl className="divide-y divide-white/[0.06]">
      {items
        .filter(({ value }) => value !== undefined && value !== null && value !== '')
        .map(({ label, value }) => (
          <div key={label} className="flex gap-6 py-3.5">
            <dt className="w-32 flex-shrink-0 text-night-400">{label}</dt>
            <dd className="min-w-0 break-words text-white">{value}</dd>
          </div>
        ))}
    </dl>
  );
}
