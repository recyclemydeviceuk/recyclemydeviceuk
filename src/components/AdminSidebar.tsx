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
    <aside className="sticky top-0 flex h-screen w-14 flex-shrink-0 flex-col self-start border-r border-white/[0.06] md:w-64">
      <div className="hidden px-5 pb-6 pt-6 md:block">
        <Link to="/panel" aria-label="Admin dashboard">
          <img
            src="https://res.cloudinary.com/dn2sab6qc/image/upload/v1770564631/recycle_my_device_transparent_z6ra8s.png"
            alt="Recycle My Device"
            className="h-10 w-auto"
          />
        </Link>
      </div>

      <nav className="flex-1 overflow-y-auto px-1.5 py-4 md:px-3 md:pt-0">
        <ul className="space-y-0.5">
          {menuItems.map((item) => (
            <li key={item.path}>
              <Link
                to={item.path}
                className={`flex items-center justify-center gap-3 rounded-xl px-3 md:justify-start py-2.5 text-sm transition-all duration-200 ${
                  isActive(item.path)
                    ? 'bg-white/[0.06] font-semibold text-white'
                    : 'font-medium text-night-300 hover:bg-white/[0.05] hover:text-white'
                }`}
              >
                <span className={isActive(item.path) ? 'text-brand' : 'text-night-500'}>
                  {item.icon}
                </span>
                <span className="sr-only md:not-sr-only">{item.name}</span>
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </aside>
  );
};

export default AdminSidebar;
