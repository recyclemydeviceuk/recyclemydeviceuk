import React from 'react';
import { Link, useLocation } from 'react-router-dom';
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
    <aside className="sticky top-0 flex h-screen w-14 flex-shrink-0 flex-col self-start border-r border-white/[0.06] md:w-64">
      <div className="hidden px-5 pb-6 pt-6 md:block">
        <Link to="/recycler/dashboard" aria-label="Recycler dashboard">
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

export default RecyclerSidebar;
