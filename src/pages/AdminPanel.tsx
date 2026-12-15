import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { LogOut, Loader2, ChevronRight } from 'lucide-react';
import AdminSidebar from '../components/AdminSidebar';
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
  const adminEmail = sessionStorage.getItem('adminEmail') || 'admin@example.com';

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
    <div className="min-h-screen bg-night-950 lg:flex">
      {/* Sidebar */}
      <AdminSidebar />

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Header */}
        <header className="z-30 lg:sticky lg:top-0 border-b border-night-800 bg-night-950">
          <div className="flex h-[76px] flex-col justify-center px-4 lg:px-8">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-xl font-semibold text-white">Dashboard</h1>
                <p className="mt-0.5 text-sm text-night-400">Welcome back, {adminEmail}</p>
              </div>
              <button
                onClick={handleLogout}
                disabled={isLoggingOut}
                className="btn-outline px-4 py-2"
              >
                {isLoggingOut ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    <span className="font-medium">Logging out...</span>
                  </>
                ) : (
                  <>
                    <LogOut className="w-4 h-4" />
                    <span className="font-medium">Logout</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </header>

        {/* Main Content Area */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          <div className="max-w-7xl mx-auto">
            {/* Loading State */}
            {loading ? (
              <div className="flex justify-center items-center py-20">
                <Loader2 className="w-12 h-12 text-brand animate-spin" />
              </div>
            ) : (
              <>
                {/* Key numbers */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                  {[
                    { label: 'Total revenue', value: `£${stats.totalRevenue.toLocaleString()}`, path: '/panel/orders' },
                    { label: 'Orders', value: stats.totalOrders, path: '/panel/orders' },
                    { label: 'Customers', value: stats.totalUsers, path: '/panel/customers' },
                    { label: 'Devices', value: stats.totalDevices, path: '/panel/devices' },
                  ].map((item) => (
                    <button
                      key={item.label}
                      onClick={() => navigate(item.path)}
                      className="panel-card p-5 text-left transition-colors hover:border-night-600"
                    >
                      <p className="text-sm text-night-300">{item.label}</p>
                      <p className="mt-2 text-3xl font-semibold text-white">{item.value}</p>
                    </button>
                  ))}
                </div>

                {/* Waiting on an admin */}
                <h2 className="mb-4 mt-10 text-base font-semibold text-white">Needs attention</h2>
                <div className="panel-card divide-y divide-night-800">
                  {[
                    { label: 'Pending orders', value: stats.pendingOrders, path: '/panel/orders' },
                    { label: 'Recycler applications to review', value: stats.pendingRecyclers, path: '/panel/recyclers' },
                    { label: 'Unread contact messages', value: contactStats.unreadContacts, path: '/panel/contact-submissions' },
                  ].map((item) => (
                    <button
                      key={item.label}
                      onClick={() => navigate(item.path)}
                      className="flex w-full items-center justify-between px-5 py-4 text-left transition-colors hover:bg-night-850"
                    >
                      <span className="text-sm text-night-100">{item.label}</span>
                      <span className="flex items-center gap-3">
                        <span className={`text-sm font-semibold ${item.value > 0 ? 'text-brand' : 'text-night-400'}`}>
                          {item.value}
                        </span>
                        <ChevronRight className="h-4 w-4 text-night-500" />
                      </span>
                    </button>
                  ))}
                </div>

                {/* Shortcuts */}
                <h2 className="mb-4 mt-10 text-base font-semibold text-white">Manage</h2>
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
                  {[
                    { title: 'Devices', text: 'Add and edit phones and pricing options', path: '/panel/devices' },
                    { title: 'Orders', text: 'Track orders, payments and customers', path: '/panel/orders' },
                    { title: `Recyclers (${stats.totalRecyclers})`, text: 'Review and manage recycler partners', path: '/panel/recyclers' },
                    { title: 'Customers', text: 'View customer profiles and order history', path: '/panel/customers' },
                    { title: 'Content', text: 'Manage blog posts and FAQs', path: '/panel/content' },
                    { title: 'Contact forms', text: 'Read and reply to customer enquiries', path: '/panel/contact-submissions' },
                  ].map((item) => (
                    <button
                      key={item.title}
                      onClick={() => navigate(item.path)}
                      className="panel-card p-5 text-left transition-colors hover:border-night-600"
                    >
                      <h3 className="text-sm font-semibold text-white">{item.title}</h3>
                      <p className="mt-1 text-sm text-night-400">{item.text}</p>
                    </button>
                  ))}
                </div>
              </>
            )}
          </div>
        </main>
      </div>
    </div>
  );
};

export default AdminPanel;
