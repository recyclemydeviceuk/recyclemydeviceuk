import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { recyclerAuthService } from '../../services/recyclerAuth';
import RecyclerSidebar from '../../components/RecyclerSidebar';
import PanelHeader from '../../components/PanelHeader';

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
    <div className="min-h-screen bg-night-950 flex">
      <RecyclerSidebar />
      <div className="flex min-w-0 flex-1 flex-col">
        <PanelHeader title="Help" onLogout={handleLogout} />

        {/* Main Content */}
        <main className="flex-1 px-4 py-6 md:p-8">
          <div className="max-w-xl space-y-1 text-lg">
            <p><a href="mailto:support@recyclemydevice.co.uk" className="text-white hover:text-brand">support@recyclemydevice.co.uk</a></p>
            <p><a href="tel:03301234567" className="text-white hover:text-brand">0330 123 4567</a></p>
            <p className="pt-3 text-sm text-night-400">Mon to Fri 9am to 6pm, Sat 10am to 4pm. We reply to emails within 24 hours.</p>
          </div>
        </main>
      </div>
    </div>
  );
};

export default RecyclerSupport;
