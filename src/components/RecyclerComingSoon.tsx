import React from 'react';
import { useNavigate } from 'react-router-dom';
import { LogOut, Clock, ArrowLeft } from 'lucide-react';
import RecyclerSidebar from './RecyclerSidebar';

interface RecyclerComingSoonProps {
  pageName: string;
  description?: string;
  icon?: React.ReactNode;
}

const RecyclerComingSoon: React.FC<RecyclerComingSoonProps> = ({ 
  pageName, 
  description = 'This feature is currently under development and will be available soon.',
  icon 
}) => {
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem('recyclerAuth');
    localStorage.removeItem('recyclerEmail');
    navigate('/recycler/login');
  };

  return (
    <div className="min-h-screen bg-night-900 flex">
      <RecyclerSidebar />
      <div className="flex-1 flex flex-col">
        {/* Header */}
        <header className="bg-night-900/80 border-b border-night-800">
          <div className="flex h-[76px] flex-col justify-center px-8">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-xl font-semibold text-white">{pageName}</h1>
                <p className="mt-0.5 text-sm text-night-400">Manage your {pageName.toLowerCase()}</p>
              </div>
              <button
                onClick={handleLogout}
                className="btn-outline px-4 py-2"
              >
                <LogOut className="w-4 h-4" />
                <span className="font-medium text-sm">Logout</span>
              </button>
            </div>
          </div>
        </header>

        {/* Main Content */}
        <main className="flex-1 overflow-y-auto p-8 flex items-center justify-center">
          <div className="max-w-2xl w-full">
            <div className="bg-night-900 rounded-xl border border-night-800 p-12 text-center">
              {/* Icon */}
              <div className="inline-flex items-center justify-center w-24 h-24 bg-night-850 rounded-full mb-6">
                {icon || <Clock className="w-12 h-12 text-brand" />}
              </div>

              {/* Title */}
              <h2 className="text-3xl font-semibold text-night-50 mb-4">Coming Soon</h2>

              {/* Description */}
              <p className="text-night-300 text-lg mb-8 leading-relaxed">
                {description}
              </p>

              {/* Features List */}
              <div className="bg-night-900 rounded-xl p-6 mb-8 border border-night-800">
                <p className="text-sm font-semibold text-night-200 mb-3">What to expect:</p>
                <ul className="space-y-2 text-left">
                  <li className="flex items-center gap-2 text-sm text-night-300">
                    <div className="w-1.5 h-1.5 bg-brand rounded-full"></div>
                    <span>Comprehensive data management</span>
                  </li>
                  <li className="flex items-center gap-2 text-sm text-night-300">
                    <div className="w-1.5 h-1.5 bg-brand rounded-full"></div>
                    <span>Real-time updates and notifications</span>
                  </li>
                  <li className="flex items-center gap-2 text-sm text-night-300">
                    <div className="w-1.5 h-1.5 bg-brand rounded-full"></div>
                    <span>Advanced filtering and search</span>
                  </li>
                  <li className="flex items-center gap-2 text-sm text-night-300">
                    <div className="w-1.5 h-1.5 bg-brand rounded-full"></div>
                    <span>Export and reporting capabilities</span>
                  </li>
                </ul>
              </div>

              {/* Back Button */}
              <button
                onClick={() => navigate('/recycler/dashboard')}
                className="inline-flex items-center gap-2 px-6 py-3 bg-brand hover:bg-brand-200 text-night-950 font-semibold rounded-lg transition-colors"
              >
                <ArrowLeft className="w-5 h-5" />
                <span>Back to Dashboard</span>
              </button>
            </div>

            {/* Additional Info */}
            <div className="mt-6 text-center">
              <p className="text-sm text-night-400">
                Need assistance?{' '}
                <button
                  onClick={() => navigate('/recycler/support')}
                  className="text-brand hover:text-brand font-medium transition-colors"
                >
                  Contact Support
                </button>
              </p>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};

export default RecyclerComingSoon;
