import {
  BarChart3,
  FileText,
  Globe,
  Home,
  Mail,
  MessageSquare,
  PoundSterling,
  Recycle,
  ShoppingBag,
  Smartphone,
  Star,
  Users,
  Wrench,
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { adminAPI } from '../../services/api';
import Logo from '../Logo';
import ProtectedRoute from '../ProtectedRoute';
import { NoticeProvider } from './Notice';
import PanelShell, { PanelLink } from './PanelShell';

const LINKS: PanelLink[] = [
  { to: '/panel', label: 'Dashboard', icon: Home, end: true },
  { to: '/panel/orders', label: 'Orders', icon: ShoppingBag },
  { to: '/panel/accounts', label: 'Accounts', icon: PoundSterling },
  { to: '/panel/devices', label: 'Devices', icon: Smartphone },
  { to: '/panel/recyclers', label: 'Recyclers', icon: Recycle },
  { to: '/panel/recycler-metrics', label: 'Recycler Metrics', icon: BarChart3 },
  { to: '/panel/customers', label: 'Customers', icon: Users },
  { to: '/panel/reviews', label: 'Reviews', icon: Star },
  { to: '/panel/content', label: 'Content', icon: FileText },
  { to: '/panel/seo', label: 'SEO', icon: Globe },
  { to: '/panel/contact-submissions', label: 'Contact Forms', icon: MessageSquare },
  { to: '/panel/newsletter-subscriptions', label: 'Newsletter', icon: Mail },
  { to: '/panel/utilities', label: 'Utilities', icon: Wrench },
];

/** Everything under /panel: signed-in admins only. */
export default function AdminArea() {
  const navigate = useNavigate();

  const logout = async () => {
    await adminAPI.auth.logout().catch(() => undefined); // signing out here matters more than the reply
    ['adminToken', 'sessionToken', 'adminEmail', 'adminAuth'].forEach((key) => sessionStorage.removeItem(key));
    navigate('/panel/login');
  };

  return (
    <ProtectedRoute>
      <NoticeProvider>
        <PanelShell
          links={LINKS}
          onLogout={logout}
          brand={
            <Link to="/panel" aria-label="Dashboard">
              <Logo className="mx-auto h-14 w-auto" />
            </Link>
          }
          compactBrand={<Logo className="h-10 w-auto" />}
          footer={
            <p className="truncate text-xs text-ink-500" title={sessionStorage.getItem('adminEmail') || ''}>
              Signed in as <span className="font-semibold text-ink-1000">{sessionStorage.getItem('adminEmail') || 'admin'}</span>
            </p>
          }
        />
      </NoticeProvider>
    </ProtectedRoute>
  );
}
