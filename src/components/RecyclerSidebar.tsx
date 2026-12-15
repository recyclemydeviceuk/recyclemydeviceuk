import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useRecycler } from '../contexts/RecyclerContext';
import { 
  LayoutDashboard,
  ShoppingBag,
  HelpCircle,
  User,
  Package,
  Star
} from 'lucide-react';

interface MenuItem {
  name: string;
  path: string;
  icon: React.ReactNode;
}

const RecyclerSidebar: React.FC = () => {
  const location = useLocation();
  const { partnerId, isLoading } = useRecycler();

  const menuItems: MenuItem[] = [
    {
      name: 'Dashboard',
      path: '/recycler/dashboard',
      icon: <LayoutDashboard className="w-[18px] h-[18px]" />
    },
    {
      name: 'Devices We Accept',
      path: '/recycler/devices-accepted',
      icon: <Package className="w-[18px] h-[18px]" />
    },
    {
      name: 'Orders',
      path: '/recycler/orders',
      icon: <ShoppingBag className="w-[18px] h-[18px]" />
    },
    {
      name: 'Reviews',
      path: '/recycler/reviews',
      icon: <Star className="w-[18px] h-[18px]" />
    },
    {
      name: 'Profile',
      path: '/recycler/profile',
      icon: <User className="w-[18px] h-[18px]" />
    },
    {
      name: 'Help & Support',
      path: '/recycler/support',
      icon: <HelpCircle className="w-[18px] h-[18px]" />
    }
  ];

  const isActive = (path: string) => {
    return location.pathname === path;
  };

  return (
    <aside className="sticky top-0 flex h-screen w-64 flex-shrink-0 flex-col self-start border-r border-white/[0.06] bg-night-900/70">
      {/* Logo Section */}
      <div className="flex items-center justify-between gap-2 px-5 pb-5 pt-6">
        <Link to="/recycler/dashboard" aria-label="Recycler dashboard">
          <img
            src="https://res.cloudinary.com/dn2sab6qc/image/upload/v1770564631/recycle_my_device_transparent_z6ra8s.png"
            alt="Recycle My Device"
            className="h-10 w-auto"
          />
        </Link>
        <span className="rounded-full border border-brand/30 bg-brand/10 px-2 py-0.5 text-[10px] font-bold uppercase tracking-[0.14em] text-brand">
          Partner
        </span>
      </div>

      {/* Navigation Menu */}
      <nav className="flex-1 overflow-y-auto px-3 pb-4">
        <p className="px-3 pb-2 pt-3 text-[11px] font-semibold uppercase tracking-[0.14em] text-night-500">Menu</p>
        <ul className="space-y-0.5">
          {menuItems.map((item) => (
            <li key={item.path}>
              <Link
                to={item.path}
                className={`group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition-all duration-200 ${
                  isActive(item.path)
                    ? 'bg-brand font-semibold text-night-950 shadow-[0_0_24px_rgba(197,237,136,0.25)]'
                    : 'font-medium text-night-300 hover:bg-white/[0.05] hover:text-white'
                }`}
              >
                <span className={isActive(item.path) ? 'text-night-950' : 'text-night-500 transition-colors group-hover:text-brand'}>
                  {item.icon}
                </span>
                <span>{item.name}</span>
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      {/* Footer Section - Always at bottom */}
      <div className="mt-auto flex-shrink-0 border-t border-white/[0.06] p-4">
        <div className="relative overflow-hidden rounded-2xl border border-brand/20 bg-gradient-to-br from-brand/[0.12] to-brand/[0.02] p-4">
          <div aria-hidden="true" className="glow-lime absolute -right-10 -top-10 h-24 w-24 opacity-60" />
          <p className="relative text-[11px] font-semibold uppercase tracking-[0.14em] text-night-400">Partner ID</p>
          <p className="relative mt-1 font-mono text-base font-bold text-brand">
            {isLoading ? <span className="animate-pulse">Loading...</span> : partnerId}
          </p>
        </div>
      </div>
    </aside>
  );
};

export default RecyclerSidebar;
