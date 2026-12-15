import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { recyclerAuthService } from '../../services/recyclerAuth';
import { LogOut } from 'lucide-react';
import RecyclerSidebar from '../../components/RecyclerSidebar';

const RecyclerSupport: React.FC = () => {
  const navigate = useNavigate();

  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const handleLogout = async () => {
    if (isLoggingOut) return;
    setIsLoggingOut(true);
    try {
      await recyclerAuthService.logout();
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      navigate('/recycler/login');
    }
  };

  return (
    <div className="min-h-screen bg-night-950 lg:flex">
      <RecyclerSidebar />
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Header */}
        <header className="z-30 lg:sticky lg:top-0 border-b border-night-800 bg-night-950">
          <div className="flex h-[76px] flex-col justify-center px-4 lg:px-8">
            <div className="flex items-center justify-between">
              <div>
                <div className="flex items-center gap-4">
                  <div>
                    <h1 className="text-xl font-semibold text-white">Help & Support</h1>
                    <p className="mt-0.5 text-sm text-night-400">
                      We're here to help you
                    </p>
                  </div>
                </div>
              </div>
              <button
                onClick={handleLogout}
                className="btn-outline px-4 py-2"
              >
                <LogOut className="w-4 h-4" />
                <span className="font-semibold text-sm">Logout</span>
              </button>
            </div>
          </div>
        </header>

        {/* Main Content */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          <div className="max-w-4xl space-y-6">
            <div className="grid gap-6 md:grid-cols-2">
              <div className="rounded-xl border border-night-800 bg-night-900 p-6">
                <p className="text-sm text-night-400">Phone</p>
                <p className="mt-1 text-lg font-semibold text-white">0330 123 4567</p>
                <p className="mt-1 text-sm text-night-400">Mon-Fri: 9am - 6pm</p>
              </div>
              <div className="rounded-xl border border-night-800 bg-night-900 p-6">
                <p className="text-sm text-night-400">Email</p>
                <a
                  href="mailto:support@recyclemydevice.co.uk"
                  className="mt-1 block break-all text-lg font-semibold text-white hover:text-brand"
                >
                  support@recyclemydevice.co.uk
                </a>
                <p className="mt-1 text-sm text-night-400">We reply within 24 hours</p>
              </div>
            </div>

            <div className="rounded-xl border border-night-800 bg-night-900">
              <h2 className="border-b border-night-800 px-6 py-4 text-base font-semibold text-white">Business hours</h2>
              <dl className="divide-y divide-night-800 px-6 text-sm">
                <div className="flex items-center justify-between py-4">
                  <dt className="text-night-300">Monday - Friday</dt>
                  <dd className="font-medium text-white">9am - 6pm</dd>
                </div>
                <div className="flex items-center justify-between py-4">
                  <dt className="text-night-300">Saturday</dt>
                  <dd className="font-medium text-white">10am - 4pm</dd>
                </div>
                <div className="flex items-center justify-between py-4">
                  <dt className="text-night-300">Sundays and Bank Holidays</dt>
                  <dd className="font-medium text-night-400">Closed</dd>
                </div>
              </dl>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};

export default RecyclerSupport;
