import React from 'react';
import { Users } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { LogOut } from 'lucide-react';
import AdminSidebar from '../../components/AdminSidebar';
import ComingSoon from '../../components/ComingSoon';

const Customer: React.FC = () => {
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem('adminAuth');
    localStorage.removeItem('adminEmail');
    navigate('/panel/login');
  };

  return (
    <div className="min-h-screen bg-night-950 lg:flex">
      <AdminSidebar />
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="z-30 lg:sticky lg:top-0 border-b border-night-800 bg-night-950">
          <div className="flex h-[76px] flex-col justify-center px-4 lg:px-8">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-xl font-semibold text-white">Customer</h1>
                <p className="mt-0.5 text-sm text-night-400">Manage customer accounts and data</p>
              </div>
              <button
                onClick={handleLogout}
                className="btn-outline px-4 py-2"
              >
                <LogOut className="w-4 h-4" />
                <span className="font-medium">Logout</span>
              </button>
            </div>
          </div>
        </header>
        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          <ComingSoon
            title="Customer Management"
            description="View and manage customer accounts, track purchases, handle support requests, and analyze customer data."
            icon={<Users className="w-12 h-12" />}
          />
        </main>
      </div>
    </div>
  );
};

export default Customer;
