interface Option {
  value: string;
  label: string;
}

interface MultiSelectDropdownProps {
  options: Option[];
  value: string[];
  onChange: (values: string[]) => void;
}

/** Pick any number of options by tapping them on or off. */
export default function MultiSelectDropdown({ options, value, onChange }: MultiSelectDropdownProps) {
  if (options.length === 0) return <p className="text-sm text-night-500">No options yet.</p>;

  return (
    <div className="flex flex-wrap gap-2">
      {options.map((option) => {
        const on = value.includes(option.value);
        return (
          <button
            key={option.value}
            type="button"
            aria-pressed={on}
            onClick={() => onChange(on ? value.filter((v) => v !== option.value) : [...value, option.value])}
            className={`pill ${on ? 'pill-on' : 'pill-off'}`}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
