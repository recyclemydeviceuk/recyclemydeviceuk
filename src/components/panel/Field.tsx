import { ReactNode } from 'react';

interface FieldProps {
  label: string;
  hint?: ReactNode;
  error?: string;
  optional?: boolean;
  className?: string;
  children: ReactNode;
}

/** A label above one input, with an optional hint or error below it. */
export default function Field({ label, hint, error, optional, className = '', children }: FieldProps) {
  return (
    <label className={`block ${className}`}>
      <span className="mb-1.5 block text-sm font-medium text-ink-800">
        {label}
        {optional && <span className="font-normal text-ink-500"> (optional)</span>}
      </span>
      {children}
      {error ? (
        <span className="mt-1.5 block text-xs font-medium text-red-600">{error}</span>
      ) : (
        hint && <span className="mt-1.5 block text-xs text-ink-500">{hint}</span>
      )}
    </label>
  );
}
