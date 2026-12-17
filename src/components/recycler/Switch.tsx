interface SwitchProps {
  on: boolean;
  onChange: (on: boolean) => void;
  label: string;
}

export default function Switch({ on, onChange, label }: SwitchProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      aria-label={label}
      onClick={() => onChange(!on)}
      className={`relative h-7 w-12 flex-shrink-0 rounded-full transition-colors focus:outline-none focus-visible:ring-4 focus-visible:ring-brand-200 disabled:opacity-60 ${
        on ? 'bg-brand' : 'bg-ink-300'
      }`}
    >
      <span className={`absolute left-1 top-1 h-5 w-5 rounded-full bg-white transition-transform ${on ? 'translate-x-5' : ''}`} />
    </button>
  );
}
