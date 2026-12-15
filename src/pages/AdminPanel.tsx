import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { LogOut, Smartphone, ShoppingBag, Users, Recycle, FileText, MessageSquare, TrendingUp, Loader2 } from 'lucide-react';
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
    <div className="min-h-screen bg-night-950 flex">
      {/* Sidebar */}
      <AdminSidebar />

      {/* Main Content */}
      <div className="flex-1 flex flex-col">
        {/* Header */}
        <header className="sticky top-0 z-30 border-b border-white/[0.06] bg-night-950/75 backdrop-blur-xl">
          <div className="px-8 py-4">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-2xl font-bold text-night-50">Dashboard</h1>
                <p className="text-sm text-night-300 mt-1">Welcome back, {adminEmail}</p>
              </div>
              <button
                onClick={handleLogout}
                disabled={isLoggingOut}
                className="border border-white/10 bg-white/[0.03] text-night-200 hover:border-red-500/40 hover:bg-red-500/10 hover:text-red-300 flex items-center space-x-2 px-4 py-2 rounded-xl transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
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
        <main className="flex-1 overflow-y-auto p-8">
          <div className="max-w-7xl mx-auto">
            {/* Loading State */}
            {loading ? (
              <div className="flex justify-center items-center py-20">
                <Loader2 className="w-12 h-12 text-brand animate-spin" />
              </div>
            ) : (
              <>
                {/* Quick Stats */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
                  <div className="bg-gradient-to-br from-brand/[0.16] via-night-900 to-night-900 border border-brand/20 rounded-2xl p-6 shadow-lg hover:shadow-2xl transform hover:scale-105 transition-all duration-200 cursor-pointer" onClick={() => navigate('/panel/devices')}>
                    <div className="flex items-center justify-between mb-4">
                      <div className="w-12 h-12 bg-white/20 backdrop-blur-sm rounded-xl flex items-center justify-center">
                        <Smartphone className="w-6 h-6 text-white" />
                      </div>
                      <span className="text-3xl font-bold text-white">{stats.totalDevices}</span>
                    </div>
                    <h3 className="text-lg font-semibold text-white mb-1">Total Devices</h3>
                    <p className="text-sm text-blue-200">Listed devices</p>
                  </div>

                  <div className="bg-gradient-to-br from-brand/[0.16] via-night-900 to-night-900 border border-brand/20 rounded-2xl p-6 shadow-lg hover:shadow-2xl transform hover:scale-105 transition-all duration-200 cursor-pointer" onClick={() => navigate('/panel/orders')}>
                    <div className="flex items-center justify-between mb-4">
                      <div className="w-12 h-12 bg-white/20 backdrop-blur-sm rounded-xl flex items-center justify-center">
                        <ShoppingBag className="w-6 h-6 text-white" />
                      </div>
                      <span className="text-3xl font-bold text-white">{stats.totalOrders}</span>
                    </div>
                    <h3 className="text-lg font-semibold text-white mb-1">Total Orders</h3>
                    <p className="text-sm text-brand-200">All orders</p>
                  </div>

                  <div className="bg-gradient-to-br from-brand/[0.16] via-night-900 to-night-900 border border-brand/20 rounded-2xl p-6 shadow-lg hover:shadow-2xl transform hover:scale-105 transition-all duration-200 cursor-pointer" onClick={() => navigate('/panel/customers')}>
                    <div className="flex items-center justify-between mb-4">
                      <div className="w-12 h-12 bg-white/20 backdrop-blur-sm rounded-xl flex items-center justify-center">
                        <Users className="w-6 h-6 text-white" />
                      </div>
                      <span className="text-3xl font-bold text-white">{stats.totalUsers}</span>
                    </div>
                    <h3 className="text-lg font-semibold text-white mb-1">Customers</h3>
                    <p className="text-sm text-purple-200">Total users</p>
                  </div>

                  <div className="bg-gradient-to-br from-orange-500/[0.18] to-orange-500/[0.04] border border-orange-500/25 rounded-2xl p-6 shadow-lg hover:shadow-2xl transform hover:scale-105 transition-all duration-200 cursor-pointer" onClick={() => navigate('/panel/recyclers')}>
                    <div className="flex items-center justify-between mb-4">
                      <div className="w-12 h-12 bg-white/20 backdrop-blur-sm rounded-xl flex items-center justify-center">
                        <Recycle className="w-6 h-6 text-white" />
                      </div>
                      <span className="text-3xl font-bold text-white">{stats.totalRecyclers}</span>
                    </div>
                    <h3 className="text-lg font-semibold text-white mb-1">Recyclers</h3>
                    <p className="text-sm text-orange-100">Active partners</p>
                  </div>
                </div>

                {/* Secondary Stats - Only Important Metrics */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                  <div className="bg-night-900 rounded-xl p-6 border border-white/[0.08] shadow-md hover:shadow-lg hover:border-brand/70 transition-all duration-200">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-night-300 mb-1">Total Revenue</p>
                        <p className="text-2xl font-bold text-night-50">£{stats.totalRevenue.toLocaleString()}</p>
                      </div>
                      <div className="w-10 h-10 bg-brand/10 rounded-lg flex items-center justify-center">
                        <TrendingUp className="w-5 h-5 text-brand" />
                      </div>
                    </div>
                  </div>

                  <div className="bg-night-900 rounded-xl p-6 border border-white/[0.08] shadow-md hover:shadow-lg hover:border-blue-400/70 transition-all duration-200 cursor-pointer" onClick={() => navigate('/panel/contact-submissions')}>
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-night-300 mb-1">Unread Contacts</p>
                        <p className="text-2xl font-bold text-night-50">{contactStats.unreadContacts}</p>
                      </div>
                      <div className="w-10 h-10 bg-blue-500/15 rounded-lg flex items-center justify-center">
                        <MessageSquare className="w-5 h-5 text-blue-400" />
                      </div>
                    </div>
                  </div>

                  <div className="bg-night-900 rounded-xl p-6 border border-white/[0.08] shadow-md hover:shadow-lg hover:border-yellow-500 transition-all duration-200 cursor-pointer" onClick={() => navigate('/panel/recyclers')}>
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-night-300 mb-1">Pending Recyclers</p>
                        <p className="text-2xl font-bold text-night-50">{stats.pendingRecyclers}</p>
                      </div>
                      <div className="w-10 h-10 bg-yellow-500/15 rounded-lg flex items-center justify-center">
                        <Recycle className="w-5 h-5 text-yellow-400" />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Quick Actions */}
                <h2 className="text-2xl font-bold text-night-50 mb-6">Quick Actions</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              <div className="bg-night-900 rounded-2xl p-6 border border-white/[0.08] shadow-md hover:shadow-xl hover:border-brand/70 transition-all duration-200">
                <div className="w-12 h-12 bg-blue-500/15 rounded-xl flex items-center justify-center mb-4">
                  <Smartphone className="w-6 h-6 text-blue-400" />
                </div>
                <h3 className="text-xl font-bold text-night-50 mb-2">Device Management</h3>
                <p className="text-night-300 text-sm mb-4">
                  Add, edit, and manage device listings and pricing
                </p>
                <button 
                  onClick={() => navigate('/panel/devices')}
                  className="px-5 py-2.5 bg-brand hover:bg-brand-200 text-night-950 rounded-lg font-semibold text-sm transform hover:scale-105 transition-all duration-200 w-full"
                >
                  Manage Devices
                </button>
              </div>

              <div className="bg-night-900 rounded-2xl p-6 border border-white/[0.08] shadow-md hover:shadow-xl hover:border-brand/70 transition-all duration-200">
                <div className="w-12 h-12 bg-brand/15 rounded-xl flex items-center justify-center mb-4">
                  <ShoppingBag className="w-6 h-6 text-brand" />
                </div>
                <h3 className="text-xl font-bold text-night-50 mb-2">Order Management</h3>
                <p className="text-night-300 text-sm mb-4">
                  Track orders, payments, and customer transactions
                </p>
                <button 
                  onClick={() => navigate('/panel/orders')}
                  className="px-5 py-2.5 bg-brand hover:bg-brand-200 text-night-950 rounded-lg font-semibold text-sm transform hover:scale-105 transition-all duration-200 w-full"
                >
                  View Orders
                </button>
              </div>

              <div className="bg-night-900 rounded-2xl p-6 border border-white/[0.08] shadow-md hover:shadow-xl hover:border-brand/70 transition-all duration-200">
                <div className="w-12 h-12 bg-orange-500/15 rounded-xl flex items-center justify-center mb-4">
                  <Recycle className="w-6 h-6 text-orange-400" />
                </div>
                <h3 className="text-xl font-bold text-night-50 mb-2">Recycler Applications</h3>
                <p className="text-night-300 text-sm mb-4">
                  Review and approve new recycler partnerships
                </p>
                <button 
                  onClick={() => navigate('/panel/recyclers')}
                  className="px-5 py-2.5 bg-brand hover:bg-brand-200 text-night-950 rounded-lg font-semibold text-sm transform hover:scale-105 transition-all duration-200 w-full"
                >
                  Review Applications
                </button>
              </div>

              <div className="bg-night-900 rounded-2xl p-6 border border-white/[0.08] shadow-md hover:shadow-xl hover:border-brand/70 transition-all duration-200">
                <div className="w-12 h-12 bg-purple-500/15 rounded-xl flex items-center justify-center mb-4">
                  <Users className="w-6 h-6 text-purple-400" />
                </div>
                <h3 className="text-xl font-bold text-night-50 mb-2">Customer Management</h3>
                <p className="text-night-300 text-sm mb-4">
                  View customer profiles and order history
                </p>
                <button 
                  onClick={() => navigate('/panel/customers')}
                  className="px-5 py-2.5 bg-brand hover:bg-brand-200 text-night-950 rounded-lg font-semibold text-sm transform hover:scale-105 transition-all duration-200 w-full"
                >
                  View Customers
                </button>
              </div>

              <div className="bg-night-900 rounded-2xl p-6 border border-white/[0.08] shadow-md hover:shadow-xl hover:border-brand/70 transition-all duration-200">
                <div className="w-12 h-12 bg-pink-500/15 rounded-xl flex items-center justify-center mb-4">
                  <FileText className="w-6 h-6 text-pink-400" />
                </div>
                <h3 className="text-xl font-bold text-night-50 mb-2">Content Management</h3>
                <p className="text-night-300 text-sm mb-4">
                  Manage blog posts, FAQs, and website content
                </p>
                <button 
                  onClick={() => navigate('/panel/content')}
                  className="px-5 py-2.5 bg-brand hover:bg-brand-200 text-night-950 rounded-lg font-semibold text-sm transform hover:scale-105 transition-all duration-200 w-full"
                >
                  Manage Content
                </button>
              </div>

              <div className="bg-night-900 rounded-2xl p-6 border border-white/[0.08] shadow-md hover:shadow-xl hover:border-brand/70 transition-all duration-200">
                <div className="w-12 h-12 bg-blue-500/15 rounded-xl flex items-center justify-center mb-4">
                  <MessageSquare className="w-6 h-6 text-blue-400" />
                </div>
                <h3 className="text-xl font-bold text-night-50 mb-2">Contact Forms</h3>
                <p className="text-night-300 text-sm mb-4">
                  View and respond to customer inquiries
                </p>
                <button 
                  onClick={() => navigate('/panel/contact-submissions')}
                  className="px-5 py-2.5 bg-brand hover:bg-brand-200 text-night-950 rounded-lg font-semibold text-sm transform hover:scale-105 transition-all duration-200 w-full"
                >
                  View Submissions
                </button>
                  </div>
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
