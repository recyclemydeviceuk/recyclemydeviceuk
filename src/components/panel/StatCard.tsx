import { LucideIcon } from 'lucide-react';
import { ReactNode } from 'react';
import { Link } from 'react-router-dom';

interface StatCardProps {
  label: string;
  value: ReactNode;
  hint?: ReactNode;
  icon?: LucideIcon;
  /** Opens this page when pressed. */
  to?: string;
}

export default function StatCard({ label, value, hint, icon: Icon, to }: StatCardProps) {
  const content = (
    <>
      <div className="flex items-start justify-between gap-3">
        <p className="text-sm font-medium text-ink-600">{label}</p>
        {Icon && (
          <span className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-xl bg-brand-100 text-brand-700">
            <Icon aria-hidden="true" className="h-5 w-5" />
          </span>
        )}
      </div>
      <p className="mt-2 text-3xl font-bold tracking-tight text-ink-1000">{value}</p>
      {hint && <p className="mt-1 text-xs text-ink-500">{hint}</p>}
    </>
  );
  return to ? (
    <Link to={to} className="card block p-5 transition-colors hover:border-brand">
      {content}
    </Link>
  ) : (
    <div className="card p-5">{content}</div>
  );
}
