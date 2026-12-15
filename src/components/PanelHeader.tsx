import { ArrowLeft } from 'lucide-react';
import { ReactNode } from 'react';
import { Link } from 'react-router-dom';

interface PanelHeaderProps {
  title: string;
  /** Shows a back arrow to this path. */
  backTo?: string;
  onLogout?: () => void;
  isLoggingOut?: boolean;
  children?: ReactNode;
}

/** Page title and log out button, shared by every admin and recycler page. */
export default function PanelHeader({ title, backTo, onLogout, isLoggingOut = false, children }: PanelHeaderProps) {
  return (
    <header className="sticky top-0 z-30 flex flex-wrap items-center justify-between gap-x-4 gap-y-3 border-b border-white/[0.06] bg-night-950/90 px-4 py-4 md:px-8 md:py-5 backdrop-blur">
      <div className="flex min-w-0 items-center gap-3">
        {backTo && (
          <Link to={backTo} aria-label="Back" className="text-night-400 transition-colors hover:text-white">
            <ArrowLeft className="h-5 w-5" />
          </Link>
        )}
        <h1 className="truncate font-display text-xl font-bold text-white md:text-2xl">{title}</h1>
      </div>
      <div className="flex flex-shrink-0 items-center gap-3 md:gap-5">
        {children}
        {onLogout && (
          <button
            type="button"
            onClick={onLogout}
            disabled={isLoggingOut}
            className="text-sm text-night-300 transition-colors hover:text-white disabled:opacity-50"
          >
            {isLoggingOut ? 'Logging out…' : 'Log out'}
          </button>
        )}
      </div>
    </header>
  );
}
