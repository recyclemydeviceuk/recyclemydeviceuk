import { FileText, HelpCircle, LayoutDashboard, Package, PoundSterling, ShoppingBag, Star, User } from 'lucide-react';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { RecyclerProvider, useRecycler } from '../../contexts/RecyclerContext';
import { recyclerAuthService } from '../../services/recyclerAuth';
import ProtectedRecyclerRoute from '../ProtectedRecyclerRoute';
import { NoticeProvider } from './Notice';
import PanelShell, { PanelLink } from './PanelShell';

const LINKS: PanelLink[] = [
  { to: '/recycler/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/recycler/orders', label: 'Orders', icon: ShoppingBag },
  { to: '/recycler/accounts', label: 'Accounts', icon: PoundSterling },
  { to: '/recycler/devices-accepted', label: 'Devices We Accept', icon: Package },
  { to: '/recycler/terms', label: 'Terms & Payment', icon: FileText },
  { to: '/recycler/reviews', label: 'Reviews', icon: Star },
  { to: '/recycler/profile', label: 'Profile', icon: User },
  { to: '/recycler/support', label: 'Help & Support', icon: HelpCircle },
];

/** The recycler's own logo, or its initials until it uploads one. */
function CompanyLogo({ className }: { className: string }) {
  const { profile } = useRecycler();
  const [broken, setBroken] = useState('');
  const name = profile?.companyName || '';

  if (profile?.logo && profile.logo !== broken) {
    return <img src={profile.logo} alt={`${name} logo`} onError={() => setBroken(profile.logo || '')} className={`object-contain ${className}`} />;
  }
  return (
    <span aria-hidden="true" className={`flex items-center justify-center bg-brand-100 text-2xl font-bold text-brand-700 ${className}`}>
      {name.slice(0, 2).toUpperCase()}
    </span>
  );
}

function Shell() {
  const navigate = useNavigate();
  const { profile, partnerId, isLoading } = useRecycler();
  const name = profile?.companyName || (isLoading ? '' : 'Your company');

  const logout = async () => {
    await recyclerAuthService.logout();
    navigate('/recycler/login');
  };

  return (
    <PanelShell
      links={LINKS}
      onLogout={logout}
      brand={
        <div className="text-center">
          <CompanyLogo className="mx-auto h-24 w-full max-w-[180px] rounded-2xl" />
          <p className="mt-3 min-h-6 break-words text-base font-bold leading-snug text-ink-1000">{name}</p>
          <p className="text-xs text-ink-500">Recycler portal</p>
        </div>
      }
      compactBrand={
        <div className="flex min-w-0 items-center gap-3">
          <CompanyLogo className="h-11 w-11 flex-shrink-0 rounded-xl" />
          <p className="truncate font-bold text-ink-1000">{name}</p>
        </div>
      }
      footer={
        <p className="text-xs text-ink-500">
          Partner ID <span className="font-mono font-semibold text-ink-1000">{isLoading ? '…' : partnerId}</span>
        </p>
      }
    />
  );
}

/** Everything under /recycler once signed in. */
export default function RecyclerArea() {
  return (
    <ProtectedRecyclerRoute>
      <RecyclerProvider>
        <NoticeProvider>
          <Shell />
        </NoticeProvider>
      </RecyclerProvider>
    </ProtectedRecyclerRoute>
  );
}
