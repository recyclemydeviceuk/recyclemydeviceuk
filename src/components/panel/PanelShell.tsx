import { Loader2, LogOut, LucideIcon, Menu, X } from 'lucide-react';
import { ReactNode, Suspense, useEffect, useState } from 'react';
import { NavLink, Outlet, useLocation } from 'react-router-dom';

export interface PanelLink {
  to: string;
  label: string;
  icon: LucideIcon;
  /** Only highlighted on this exact page, for a dashboard whose address starts all the others. */
  end?: boolean;
}

interface PanelShellProps {
  /** Logo or company at the top of the menu. */
  brand: ReactNode;
  /** The same for the bar shown on phones. */
  compactBrand: ReactNode;
  links: PanelLink[];
  footer: ReactNode;
  onLogout: () => Promise<void>;
}

/** The frame both portals share: menu on the left (a slide-out one on phones) and the page on the right. */
export default function PanelShell({ brand, compactBrand, links, footer, onLogout }: PanelShellProps) {
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);
  const [leaving, setLeaving] = useState(false);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  const logout = async () => {
    setLeaving(true);
    await onLogout();
  };

  return (
    <div className="min-h-screen bg-ink-50 lg:flex print:bg-white">
      <div className="sticky top-0 z-40 flex h-16 items-center justify-between gap-3 border-b border-ink-200 bg-white px-4 lg:hidden print:hidden">
        {compactBrand}
        <button type="button" onClick={() => setOpen(true)} aria-label="Open menu" aria-expanded={open} className="rounded-xl p-2 text-ink-1000 hover:bg-ink-100">
          <Menu className="h-6 w-6" />
        </button>
      </div>

      {open && <div className="fixed inset-0 z-40 bg-ink-1000/50 lg:hidden" onClick={() => setOpen(false)} />}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-72 flex-col print:hidden border-r border-ink-200 bg-white transition-transform lg:sticky lg:top-0 lg:z-auto lg:h-screen lg:w-64 lg:flex-shrink-0 lg:translate-x-0 lg:transition-none ${
          open ? 'translate-x-0' : 'invisible -translate-x-full lg:visible'
        }`}
      >
        <div className="relative border-b border-ink-200 p-5">
          {brand}
          <button type="button" onClick={() => setOpen(false)} aria-label="Close menu" className="absolute right-3 top-3 rounded-lg p-1.5 text-ink-500 hover:bg-ink-100 lg:hidden">
            <X className="h-5 w-5" />
          </button>
        </div>
        <nav aria-label="Portal" className="flex-1 overflow-y-auto p-3">
          <ul className="space-y-1">
            {links.map(({ to, label, icon: Icon, end }) => (
              <li key={to}>
                <NavLink
                  to={to}
                  end={end}
                  className={({ isActive }) =>
                    `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors ${
                      isActive ? 'bg-brand text-white' : 'text-ink-700 hover:bg-ink-100 hover:text-ink-1000'
                    }`
                  }
                >
                  <Icon aria-hidden="true" className="h-5 w-5 flex-shrink-0" />
                  {label}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
        <div className="space-y-3 border-t border-ink-200 p-4">
          {footer}
          <button type="button" onClick={logout} disabled={leaving} className="panel-btn panel-btn-outline w-full">
            {leaving ? <Loader2 aria-hidden="true" className="h-4 w-4 animate-spin" /> : <LogOut aria-hidden="true" className="h-4 w-4" />}
            Log out
          </button>
        </div>
      </aside>

      <div className="min-w-0 flex-1">
        <Suspense fallback={null}>
          <Outlet />
        </Suspense>
      </div>
    </div>
  );
}
