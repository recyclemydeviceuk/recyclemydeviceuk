import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import AdminSidebar from '../components/AdminSidebar';
import PanelStats from '../components/PanelStats';
import PanelHeader from '../components/PanelHeader';
import { adminAPI } from '../services/api';

interface DashboardStats {
  totalOrders: number;
  totalUsers: number;
  totalRecyclers: number;
  totalDevices: number;
  totalRevenue: number;
  pendingOrders: number;
  pendingRecyclers: number;
}

const AdminPanel: React.FC = () => {
  const navigate = useNavigate();
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState<DashboardStats>({
    totalOrders: 0,
    totalUsers: 0,
    totalRecyclers: 0,
    totalDevices: 0,
    totalRevenue: 0,
    pendingOrders: 0,
    pendingRecyclers: 0,
  });
  const [contactStats, setContactStats] = useState({ unreadContacts: 0 });

  // Fetch dashboard stats
  useEffect(() => {
    fetchDashboardStats();
    fetchContactStats();
  }, []);

  const fetchDashboardStats = async () => {
    try {
      setLoading(true);
      const response: any = await adminAPI.dashboard.getStats();
      console.log('🔍 Full Dashboard Response:', JSON.stringify(response, null, 2));
      
      // Axios interceptor returns response.data directly
      // Backend sends: { success: true, data: { overview: {...} } }
      // After interceptor: { success: true, data: { overview: {...} } }
      if (response?.data?.overview) {
        console.log('✅ Setting stats from response.data.overview:', response.data.overview);
        const newStats = response.data.overview;
        console.log('📊 Pending Recyclers value being set:', newStats.pendingRecyclers);
        setStats(newStats);
        console.log('📊 Stats state after setStats called (async, may not reflect immediately)');
      } else {
        console.error('❌ Unexpected response structure. Full response:', response);
        console.error('response.data:', response?.data);
        console.error('response.overview:', response?.overview);
      }
    } catch (error: any) {
      console.error('❌ Error fetching dashboard stats:', error);
      console.error('Error response:', error.response);
    } finally {
      setLoading(false);
    }
  };

  const fetchContactStats = async () => {
    try {
      const response: any = await adminAPI.contacts.getStats();
      console.log('Contact Stats API Response:', response);
      
      // Axios interceptor already unwraps response.data
      if (response?.data) {
        setContactStats({ unreadContacts: response.data.unreadContacts || 0 });
      } else {
        console.warn('Contact stats not in expected format:', response);
      }
    } catch (error: any) {
      console.error('Error fetching contact stats:', error);
      console.error('Error details:', error.response?.data);
    }
  };

  const handleLogout = async () => {
    setIsLoggingOut(true);
    try {
      // Call logout API to invalidate session in database
      await adminAPI.auth.logout();
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      // Clear all session data from sessionStorage
      sessionStorage.removeItem('adminToken');
      sessionStorage.removeItem('sessionToken');
      sessionStorage.removeItem('adminEmail');
      sessionStorage.removeItem('adminAuth');
      
      // Redirect to login
      navigate('/panel/login');
      setIsLoggingOut(false);
    }
  };

  return (
    <div className="min-h-screen bg-night-950 flex">
      {/* Sidebar */}
      <AdminSidebar />

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        <PanelHeader title="Dashboard" onLogout={handleLogout} isLoggingOut={isLoggingOut} />

        {/* Main Content Area */}
        <main className="flex-1 px-4 py-6 md:p-8">
          <div className="max-w-5xl">
            {/* Loading State */}
            {loading ? (
              <p className="py-16 text-center text-night-400">Loading…</p>
            ) : (
              <>
                <PanelStats
                  items={[
                    { label: 'Orders', value: stats.totalOrders, onClick: () => navigate('/panel/orders') },
                    { label: 'Customers', value: stats.totalUsers, onClick: () => navigate('/panel/customers') },
                    { label: 'Devices', value: stats.totalDevices, onClick: () => navigate('/panel/devices') },
                    { label: 'Revenue', value: `£${stats.totalRevenue.toLocaleString()}` },
                  ]}
                />

                <h2 className="mt-12 font-display text-lg font-bold text-white">To do</h2>
                <ul className="mt-2 max-w-xl divide-y divide-white/[0.06]">
                  {[
                    { label: 'Recycler applications to review', count: stats.pendingRecyclers, path: '/panel/recyclers' },
                    { label: 'Unread contact messages', count: contactStats.unreadContacts, path: '/panel/contact-submissions' },
                  ].map(({ label, count, path }) => (
                    <li key={path}>
                      <button
                        type="button"
                        onClick={() => navigate(path)}
                        className="flex w-full items-center justify-between py-4 text-left text-night-200 transition-colors hover:text-white"
                      >
                        {label}
                        <span className={`font-display text-lg font-bold ${count > 0 ? 'text-brand' : 'text-night-500'}`}>{count}</span>
                      </button>
                    </li>
                  ))}
                </ul>
              </>
            )}
          </div>
        </main>
      </div>
    </div>
  );
};

export default AdminPanel;
