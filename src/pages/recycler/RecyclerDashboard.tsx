import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { recyclerAuthService } from '../../services/recyclerAuth';
import { recyclerAPI } from '../../services/api';
import { LogOut, AlertCircle } from 'lucide-react';
import RecyclerSidebar from '../../components/RecyclerSidebar';
import { DeviceImage } from '../../components/DeviceCard';

const RecyclerDashboard: React.FC = () => {
  const navigate = useNavigate();
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const userData = recyclerAuthService.getUserData();
  const recyclerEmail = userData.email;

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const [statsResponse, ordersResponse] = await Promise.all([
        recyclerAPI.dashboard.getStats(),
        recyclerAPI.dashboard.getRecentOrders(4)
      ]);
      
      // axios interceptor returns response.data directly
      if (statsResponse?.data) {
        const data = statsResponse.data;
        setStats({
          totalDevicesPurchased: data.orders?.total || 0,
          totalPayout: data.revenue?.total || 0,
          averagePrice: data.orders?.total > 0 ? (data.revenue?.total / data.orders?.total) : 0,
          activeOrders: (data.orders?.pending || 0) + (data.orders?.processing || 0),
          completedOrders: data.orders?.completed || 0,
          pendingPayments: data.revenue?.pending || 0
        });
      }
      
      if (ordersResponse?.data) {
        setRecentOrders(ordersResponse.data);
      }
    } catch (error: any) {
      console.error('Error fetching dashboard data:', error);
      setError(error.message || 'Failed to load dashboard data');
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogout = async () => {
    if (isLoggingOut) return;
    
    setIsLoggingOut(true);
    try {
      // Call backend to invalidate session
      await recyclerAuthService.logout();
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      // Navigate to login
      navigate('/recycler/login');
    }
  };

  const [stats, setStats] = useState({
    totalDevicesPurchased: 0,
    totalPayout: 0,
    averagePrice: 0,
    activeOrders: 0,
    completedOrders: 0,
    pendingPayments: 0
  });

  const [recentOrders, setRecentOrders] = useState<any[]>([]);

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'completed':
        return 'bg-brand/15 text-brand border-brand/25';
      case 'pending':
        return 'bg-amber-500/15 text-amber-300 border-amber-500/25';
      case 'processing':
        return 'bg-night-800 text-night-200 border-night-700';
      default:
        return 'bg-night-850 text-night-200 border-night-800';
    }
  };

  return (
    <div className="min-h-screen bg-night-950 lg:flex">
      <RecyclerSidebar />
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Enhanced Header */}
        <header className="z-30 lg:sticky lg:top-0 border-b border-night-800 bg-night-950">
          <div className="flex h-[76px] flex-col justify-center px-4 lg:px-8">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-6">
                <div>
                  <h1 className="text-xl font-semibold text-white">Dashboard</h1>
                  <p className="mt-0.5 text-sm text-night-400">
                    Welcome back, <span className="font-semibold text-night-50">{recyclerEmail?.split('@')[0] || 'Partner'}</span>
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <button
                  onClick={handleLogout}
                  disabled={isLoggingOut}
                  className="btn-outline px-4 py-2"
                >
                  {isLoggingOut ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                      <span className="font-semibold text-sm">Logging out...</span>
                    </>
                  ) : (
                    <>
                      <LogOut className="w-4 h-4" />
                      <span className="font-semibold text-sm">Logout</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </header>

        {/* Main Content */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          <div className="max-w-7xl mx-auto space-y-8">
            {/* Loading State */}
            {isLoading && (
              <div className="flex items-center justify-center py-20">
                <div className="flex flex-col items-center gap-4">
                  <div className="w-8 h-8 border-2 border-brand border-t-transparent rounded-full animate-spin"></div>
                  <p className="text-night-300 font-semibold">Loading dashboard data...</p>
                </div>
              </div>
            )}

            {/* Error State */}
            {error && (
              <div className="bg-red-500/10 border border-red-500/25 rounded-xl p-6">
                <div className="flex items-center gap-3">
                  <AlertCircle className="w-6 h-6 text-red-400" />
                  <div>
                    <h3 className="font-semibold text-red-200">Error Loading Dashboard</h3>
                    <p className="text-sm text-red-300 mt-1">{error}</p>
                  </div>
                </div>
                <button
                  onClick={fetchDashboardData}
                  className="mt-4 px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg font-semibold text-sm transition-colors"
                >
                  Try Again
                </button>
              </div>
            )}

            {!isLoading && !error && (
            <>
            {/* Key numbers */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {[
                { label: 'Total devices', value: stats.totalDevicesPurchased, note: 'Purchased so far' },
                {
                  label: 'Total payout',
                  value: `£${Math.round(stats.totalPayout).toLocaleString()}`,
                  note: `Average £${Math.round(stats.averagePrice)} per device`,
                },
                { label: 'Active orders', value: stats.activeOrders, note: `${stats.completedOrders} completed` },
                {
                  label: 'Pending payments',
                  value: `£${Math.round(stats.pendingPayments).toLocaleString()}`,
                  note: 'Awaiting processing',
                },
              ].map((item) => (
                <div key={item.label} className="panel-card p-5">
                  <p className="text-sm text-night-300">{item.label}</p>
                  <p className="mt-2 text-3xl font-semibold text-white">{item.value}</p>
                  <p className="mt-1 text-sm text-night-400">{item.note}</p>
                </div>
              ))}
            </div>

            {/* Recent orders */}
            <div className="panel-card overflow-hidden">
              <div className="flex items-center justify-between border-b border-night-800 px-5 py-4">
                <h2 className="text-base font-semibold text-white">Recent orders</h2>
                <button onClick={() => navigate('/recycler/orders')} className="link-underline text-sm">
                  View all
                </button>
              </div>
              {recentOrders.length === 0 ? (
                <p className="px-5 py-12 text-center text-sm text-night-400">No orders yet.</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead>
                      <tr className="border-b border-night-800 text-night-400">
                        {['Order', 'Device', 'Customer', 'Price', 'Status', 'Date'].map((heading) => (
                          <th key={heading} className="whitespace-nowrap px-5 py-3 font-medium">
                            {heading}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-night-800">
                      {recentOrders.map((order) => (
                        <tr key={order._id || order.id}>
                          <td className="whitespace-nowrap px-5 py-3.5 font-medium text-white">
                            {order.orderNumber || order.id}
                          </td>
                          <td className="whitespace-nowrap px-5 py-3.5">
                            <div className="flex items-center gap-3">
                              <DeviceImage
                                src={order.deviceId?.image || order.deviceId?.imageUrl}
                                alt=""
                                className="h-8 w-8 object-contain"
                              />
                              <span className="text-night-100">{order.deviceId?.name || order.deviceName || 'Device'}</span>
                            </div>
                          </td>
                          <td className="whitespace-nowrap px-5 py-3.5 text-night-200">
                            {order.customerName || order.customer?.name || 'Customer'}
                          </td>
                          <td className="whitespace-nowrap px-5 py-3.5 font-medium text-white">£{order.amount || 0}</td>
                          <td className="whitespace-nowrap px-5 py-3.5">
                            <span className={`rounded-md border px-2 py-1 text-xs font-medium ${getStatusBadge(order.status)}`}>
                              {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                            </span>
                          </td>
                          <td className="whitespace-nowrap px-5 py-3.5 text-night-300">
                            {new Date(order.createdAt || order.date).toLocaleDateString('en-GB', {
                              day: 'numeric',
                              month: 'short',
                              year: 'numeric',
                            })}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
            </>
            )}
          </div>
        </main>
      </div>
    </div>
  );
};

export default RecyclerDashboard;
