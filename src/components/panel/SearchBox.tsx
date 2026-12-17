import { Search, X } from 'lucide-react';

interface SearchBoxProps {
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
}

export default function SearchBox({ value, onChange, placeholder }: SearchBoxProps) {
  return (
    <label className="relative block min-w-0 flex-1 basis-full sm:min-w-64 sm:basis-0">
      <span className="sr-only">{placeholder}</span>
      <Search aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-500" />
      <input type="text" value={value} onChange={(event) => onChange(event.target.value)} placeholder={placeholder} className="panel-input w-full px-9" />
      {value && (
        <button type="button" onClick={() => onChange('')} aria-label="Clear search" className="absolute right-2 top-1/2 -translate-y-1/2 rounded-lg p-1 text-ink-500 hover:text-ink-1000">
          <X className="h-4 w-4" />
        </button>
      )}
    </label>
  );
}
