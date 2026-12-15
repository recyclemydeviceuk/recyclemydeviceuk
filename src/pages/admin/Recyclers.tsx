import React from 'react';
import { Recycle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { LogOut } from 'lucide-react';
import AdminSidebar from '../../components/AdminSidebar';
import ComingSoon from '../../components/ComingSoon';

const Recyclers: React.FC = () => {
  const navigate = useNavigate();
  const adminEmail = localStorage.getItem('adminEmail') || 'admin@example.com';

  const handleLogout = () => {
    localStorage.removeItem('adminAuth');
    localStorage.removeItem('adminEmail');
    navigate('/panel/login');
  };

  return (
    <div className="min-h-screen bg-night-950 flex">
      <AdminSidebar />
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 border-b border-white/[0.06] bg-night-950/75 backdrop-blur-xl">
          <div className="px-8 py-4">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-2xl font-bold text-night-50">Recyclers</h1>
                <p className="text-sm text-night-300 mt-1">Manage recycler partners</p>
              </div>
              <button
                onClick={handleLogout}
                className="border border-white/10 bg-white/[0.03] text-night-200 hover:border-red-500/40 hover:bg-red-500/10 hover:text-red-300 flex items-center space-x-2 rounded-xl px-4 py-2 text-sm font-medium transition-all duration-200"
              >
                <LogOut className="w-4 h-4" />
                <span className="font-medium">Logout</span>
              </button>
            </div>
          </div>
        </header>
        <main className="flex-1 px-4 py-6 md:p-8">
          <ComingSoon
            title="Recyclers Management"
            description="Manage recycler partnerships, track device processing, and monitor environmental impact."
            icon={<Recycle className="w-12 h-12" />}
          />
        </main>
      </div>
    </div>
  );
};

export default Recyclers;
