import { X } from 'lucide-react';
import { useState } from 'react';
import { deviceImage, onDeviceImageError } from '../../../data/deviceImages';
import { PanelPhone } from '../../../hooks/useSitePages';

interface PhonePickerProps {
  phones: PanelPhone[];
  /** Ids, in the order they show. */
  value: string[];
  onChange: (ids: string[]) => void;
  label: string;
  max?: number;
}

/** Type part of a name and pick phones one by one. */
export default function PhonePicker({ phones, value, onChange, label, max = 24 }: PhonePickerProps) {
  const [search, setSearch] = useState('');
  const words = search.toLowerCase().split(/\s+/).filter(Boolean);
  const matches = words.length ? phones.filter(({ _id, name }) => !value.includes(_id) && words.every((word) => name.toLowerCase().includes(word))).slice(0, 8) : [];
  const chosen = value.map((id) => phones.find(({ _id }) => _id === id)).filter((phone): phone is PanelPhone => Boolean(phone));

  const add = (id: string) => {
    onChange([...value, id]);
    setSearch('');
  };

  return (
    <div>
      {chosen.length > 0 && (
        <ul className="mb-3 flex flex-wrap gap-2">
          {chosen.map(({ _id, name, image }) => (
            <li key={_id} className="flex items-center gap-2 rounded-xl border border-ink-200 bg-white py-1 pl-1.5 pr-1 text-sm font-semibold text-ink-1000">
              <img src={deviceImage(image || '')} alt="" onError={onDeviceImageError} className="h-8 w-8 object-contain" />
              {name}
              <button type="button" onClick={() => onChange(value.filter((id) => id !== _id))} aria-label={`Remove ${name}`} className="rounded-lg p-1 text-ink-500 hover:bg-red-50 hover:text-red-600">
                <X className="h-4 w-4" />
              </button>
            </li>
          ))}
        </ul>
      )}
      <input
        type="search"
        value={search}
        onChange={(event) => setSearch(event.target.value)}
        onKeyDown={(event) => {
          if (event.key !== 'Enter') return;
          event.preventDefault();
          if (matches[0]) add(matches[0]._id);
        }}
        disabled={value.length >= max}
        aria-label={label}
        placeholder="Search phones, for example iPhone 16"
        className="panel-input w-full"
      />
      {words.length > 0 && (
        <ul className="mt-2 divide-y divide-ink-200 overflow-hidden rounded-xl border border-ink-200">
          {matches.map(({ _id, name, image }) => (
            <li key={_id}>
              <button type="button" onClick={() => add(_id)} className="flex w-full items-center gap-3 px-3 py-2 text-left text-sm font-medium text-ink-1000 hover:bg-ink-100">
                <img src={deviceImage(image || '')} alt="" onError={onDeviceImageError} className="h-8 w-8 object-contain" />
                {name}
              </button>
            </li>
          ))}
          {matches.length === 0 && <li className="px-3 py-3 text-sm text-ink-600">No phones match.</li>}
        </ul>
      )}
    </div>
  );
}
