import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { 
  Smartphone, 
  ShoppingBag, 
  Wrench, 
  Recycle, 
  FileText, 
  Home,
  Users,
  MessageSquare,
  BarChart3,
  Star,
  Mail
} from 'lucide-react';

interface MenuItem {
  name: string;
  path: string;
  icon: React.ReactNode;
}

const AdminSidebar: React.FC = () => {
  const location = useLocation();

  const menuItems: MenuItem[] = [
    {
      name: 'Dashboard',
      path: '/panel',
      icon: <Home className="w-[18px] h-[18px]" />
    },
    {
      name: 'Devices',
      path: '/panel/devices',
      icon: <Smartphone className="w-[18px] h-[18px]" />
    },
    {
      name: 'Orders',
      path: '/panel/orders',
      icon: <ShoppingBag className="w-[18px] h-[18px]" />
    },
    {
      name: 'Utilities',
      path: '/panel/utilities',
      icon: <Wrench className="w-[18px] h-[18px]" />
    },
    {
      name: 'Recyclers',
      path: '/panel/recyclers',
      icon: <Recycle className="w-[18px] h-[18px]" />
    },
    {
      name: 'Recycler Metrics',
      path: '/panel/recycler-metrics',
      icon: <BarChart3 className="w-[18px] h-[18px]" />
    },
    {
      name: 'Customer',
      path: '/panel/customers',
      icon: <Users className="w-[18px] h-[18px]" />
    },
    {
      name: 'Reviews',
      path: '/panel/reviews',
      icon: <Star className="w-[18px] h-[18px]" />
    },
    {
      name: 'Content',
      path: '/panel/content',
      icon: <FileText className="w-[18px] h-[18px]" />
    },
    {
      name: 'Contact Forms',
      path: '/panel/contact-submissions',
      icon: <MessageSquare className="w-[18px] h-[18px]" />
    },
    {
      name: 'Newsletter',
      path: '/panel/newsletter-subscriptions',
      icon: <Mail className="w-[18px] h-[18px]" />
    }
  ];

  const isActive = (path: string) => {
    if (path === '/panel') {
      return location.pathname === '/panel';
    }
    return location.pathname.startsWith(path);
  };

  return (
    <aside className="sticky top-0 flex h-screen w-64 flex-shrink-0 flex-col self-start border-r border-white/[0.06] bg-night-900/70">
      {/* Logo Section */}
      <div className="flex items-center justify-between gap-2 px-5 pb-5 pt-6">
        <Link to="/panel" aria-label="Admin dashboard">
          <img
            src="https://res.cloudinary.com/dn2sab6qc/image/upload/v1770564631/recycle_my_device_transparent_z6ra8s.png"
            alt="Recycle My Device"
            className="h-10 w-auto"
          />
        </Link>
        <span className="rounded-full border border-brand/30 bg-brand/10 px-2 py-0.5 text-[10px] font-bold uppercase tracking-[0.14em] text-brand">
          Admin
        </span>
      </div>

      {/* Navigation Menu */}
      <nav className="flex-1 overflow-y-auto px-3 pb-4">
        <p className="px-3 pb-2 pt-3 text-[11px] font-semibold uppercase tracking-[0.14em] text-night-500">Manage</p>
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

      {/* Footer Section */}
      <div className="border-t border-white/[0.06] p-4">
        <div className="flex items-center gap-3 rounded-2xl border border-white/[0.06] bg-white/[0.03] p-3">
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-pulse-ring rounded-full bg-brand" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-brand" />
          </span>
          <div className="text-xs">
            <p className="font-semibold text-night-100">Admin Panel</p>
            <p className="text-night-500">v1.0.0</p>
          </div>
        </div>
      </div>
    </aside>
  );
};

export default AdminSidebar;
