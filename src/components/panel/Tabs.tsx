interface TabsProps<T extends string> {
  label: string;
  tabs: { id: T; label: string; count?: number }[];
  value: T;
  onChange: (id: T) => void;
}

export default function Tabs<T extends string>({ label, tabs, value, onChange }: TabsProps<T>) {
  return (
    <div role="group" aria-label={label} className="flex gap-1 overflow-x-auto overflow-y-hidden border-b border-ink-200">
      {tabs.map((tab) => (
        <button
          key={tab.id}
          type="button"
          aria-pressed={tab.id === value}
          onClick={() => onChange(tab.id)}
          className={`flex flex-shrink-0 items-center gap-2 border-b-2 px-4 py-3 text-sm font-semibold transition-colors ${
            tab.id === value ? 'border-brand text-brand-700' : 'border-transparent text-ink-600 hover:text-ink-1000'
          }`}
        >
          {tab.label}
          {tab.count ? <span className="rounded-full bg-brand px-2 py-0.5 text-xs text-white">{tab.count}</span> : null}
        </button>
      ))}
    </div>
  );
}
