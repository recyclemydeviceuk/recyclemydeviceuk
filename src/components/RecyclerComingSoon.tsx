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
    <div className="min-h-screen bg-gradient-to-br from-white/[0.05] to-white/[0.02] flex">
      <RecyclerSidebar />
      <div className="flex-1 flex flex-col">
        {/* Header */}
        <header className="bg-night-900/80 backdrop-blur-md border-b border-white/[0.08] shadow-sm">
          <div className="px-8 py-5">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-2xl font-bold text-night-50">{pageName}</h1>
                <p className="text-sm text-night-400 mt-1">Manage your {pageName.toLowerCase()}</p>
              </div>
              <button
                onClick={handleLogout}
                className="border border-white/10 bg-white/[0.03] text-night-200 hover:border-red-500/40 hover:bg-red-500/10 hover:text-red-300 flex items-center space-x-2 px-4 py-2.5 rounded-xl transition-all duration-200"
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
            <div className="bg-night-900 rounded-3xl shadow-xl border border-white/[0.08] p-12 text-center">
              {/* Icon */}
              <div className="inline-flex items-center justify-center w-24 h-24 bg-gradient-to-br from-brand/10 to-brand/5 rounded-full mb-6">
                {icon || <Clock className="w-12 h-12 text-brand" />}
              </div>

              {/* Title */}
              <h2 className="text-3xl font-bold text-night-50 mb-4">Coming Soon</h2>

              {/* Description */}
              <p className="text-night-300 text-lg mb-8 leading-relaxed">
                {description}
              </p>

              {/* Features List */}
              <div className="bg-gradient-to-br from-white/[0.05] to-white/[0.02] rounded-2xl p-6 mb-8 border border-white/[0.05]">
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
                className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-brand to-brand-400 hover:from-brand hover:to-brand-400 text-night-950 font-semibold rounded-xl shadow-lg hover:shadow-xl transition-all duration-200"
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
