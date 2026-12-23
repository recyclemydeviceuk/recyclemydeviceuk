import { ChevronDown, ChevronUp, Plus, Trash2 } from 'lucide-react';
import { ReactNode } from 'react';

interface RowsProps<T> {
  items: T[];
  onChange: (items: T[]) => void;
  /** A new, empty row. */
  blank: T;
  addLabel: string;
  /** What one row is called, for its buttons: "question 2". */
  noun: string;
  max?: number;
  /** For rows that are one line high: the buttons sit side by side. */
  short?: boolean;
  children: (item: T, change: (part: Partial<T>) => void, index: number) => ReactNode;
}

const ICON = 'rounded-lg p-1.5 text-ink-500 hover:bg-ink-100 hover:text-ink-1000 disabled:opacity-30';

/** A list that can be added to, put in order and shortened. */
export default function Rows<T extends object>({ items, onChange, blank, addLabel, noun, max = 30, short, children }: RowsProps<T>) {
  const swap = (from: number, to: number) => {
    const next = [...items];
    [next[from], next[to]] = [next[to], next[from]];
    onChange(next);
  };
  return (
    <div>
      {items.length > 0 && (
        <ul className="mb-3 space-y-3">
          {items.map((item, index) => (
            <li key={index} className={`flex gap-2 rounded-xl border border-ink-200 bg-ink-50 p-3 ${short ? 'flex-col sm:flex-row sm:items-center' : ''}`}>
              <div className="min-w-0 flex-1">{children(item, (part) => onChange(items.map((other, at) => (at === index ? { ...other, ...part } : other))), index)}</div>
              <div className={`flex flex-shrink-0 ${short ? 'self-end sm:self-auto' : 'flex-col'}`}>
                <button type="button" disabled={index === 0} onClick={() => swap(index, index - 1)} aria-label={`Move ${noun} ${index + 1} up`} className={ICON}>
                  <ChevronUp className="h-4 w-4" />
                </button>
                <button type="button" disabled={index === items.length - 1} onClick={() => swap(index, index + 1)} aria-label={`Move ${noun} ${index + 1} down`} className={ICON}>
                  <ChevronDown className="h-4 w-4" />
                </button>
                <button type="button" onClick={() => onChange(items.filter((_, at) => at !== index))} aria-label={`Remove ${noun} ${index + 1}`} className={`${ICON} hover:bg-red-50 hover:text-red-600`}>
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
      <button type="button" disabled={items.length >= max} onClick={() => onChange([...items, blank])} className="panel-btn panel-btn-outline">
        <Plus aria-hidden="true" className="h-4 w-4" />
        {addLabel}
      </button>
    </div>
  );
}
