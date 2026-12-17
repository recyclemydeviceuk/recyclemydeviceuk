import { ReactNode } from 'react';

/** A small list of labels and values. Empty values are left out. */
export default function Facts({ items }: { items: [label: string, value: ReactNode][] }) {
  return (
    <dl className="grid gap-x-6 gap-y-4 sm:grid-cols-2">
      {items
        .filter(([, value]) => value)
        .map(([label, value]) => (
          <div key={label} className="min-w-0">
            <dt className="text-xs font-medium text-ink-500">{label}</dt>
            <dd className="mt-0.5 break-words text-sm font-medium text-ink-1000">{value}</dd>
          </div>
        ))}
    </dl>
  );
}
