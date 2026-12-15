import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useRecycler } from '../contexts/RecyclerContext';
import { 
  LayoutDashboard,
  ShoppingBag,
  HelpCircle,
  User,
  Package,
  Star,
  Menu,
  X
} from 'lucide-react';
import Logo from './Logo';

interface MenuItem {
  name: string;
  path: string;
  icon: React.ReactNode;
}

const RecyclerSidebar: React.FC = () => {
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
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
    <aside className="sticky top-0 z-40 border-b border-night-800 bg-night-950 lg:z-auto lg:flex lg:h-screen lg:w-60 lg:flex-shrink-0 lg:flex-col lg:self-start lg:border-b-0 lg:border-r">
      {/* Logo Section */}
      <div className="flex h-16 items-center justify-between gap-2 px-4 lg:h-[76px] lg:border-b lg:border-night-800 lg:px-5">
        <Link to="/recycler/dashboard" aria-label="Recycler dashboard">
          <Logo />
        </Link>
        <div className="flex items-center gap-3">
          <span className="text-xs font-medium text-night-400">Partner</span>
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

      {/* Partner ID, always at the bottom */}
      <div className="hidden border-t border-night-800 px-5 py-4 lg:block">
        <p className="text-xs text-night-400">Partner ID</p>
        <p className="mt-1 font-mono text-sm font-medium text-white">{isLoading ? 'Loading...' : partnerId}</p>
      </div>
    </aside>
  );
};

export default RecyclerSidebar;
