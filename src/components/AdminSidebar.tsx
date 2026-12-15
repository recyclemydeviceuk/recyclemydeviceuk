import React, { useState } from 'react';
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
  Mail,
  Menu,
  X
} from 'lucide-react';
import Logo from './Logo';

interface MenuItem {
  name: string;
  path: string;
  icon: React.ReactNode;
}

const AdminSidebar: React.FC = () => {
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);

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
    <aside className="sticky top-0 z-40 border-b border-night-800 bg-night-950 lg:z-auto lg:flex lg:h-screen lg:w-60 lg:flex-shrink-0 lg:flex-col lg:self-start lg:border-b-0 lg:border-r">
      {/* Logo Section */}
      <div className="flex h-16 items-center justify-between gap-2 px-4 lg:h-[76px] lg:border-b lg:border-night-800 lg:px-5">
        <Link to="/panel" aria-label="Admin dashboard">
          <Logo />
        </Link>
        <div className="flex items-center gap-3">
          <span className="text-xs font-medium text-night-400">Admin</span>
          <button
            type="button"
            onClick={() => setMenuOpen(!menuOpen)}
            className="-mr-2 p-2 text-white lg:hidden"
            aria-label="Toggle menu"
            aria-expanded={menuOpen}
          >
            {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Navigation Menu */}
      <nav className={`${menuOpen ? 'block' : 'hidden'} max-h-[calc(100vh-4rem)] overflow-y-auto border-t border-night-800 px-3 py-4 lg:block lg:max-h-none lg:flex-1 lg:border-t-0`}>
        <ul className="space-y-0.5">
          {menuItems.map((item) => (
            <li key={item.path}>
              <Link
                to={item.path}
                className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                  isActive(item.path)
                    ? 'bg-night-800 text-white'
                    : 'text-night-300 hover:bg-night-900 hover:text-white'
                }`}
              >
                <span className={isActive(item.path) ? 'text-brand' : 'text-night-400'}>
                  {item.icon}
                </span>
                <span>{item.name}</span>
              </Link>
            </li>
          ))}
        </ul>
      </nav>

    </aside>
  );
};

export default AdminSidebar;
