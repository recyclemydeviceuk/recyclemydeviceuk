import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { recyclerAuthService } from '../../services/recyclerAuth';
import { recyclerAPI } from '../../services/api';
import RecyclerSidebar from '../../components/RecyclerSidebar';
import StatusText from '../../components/StatusText';
import PanelStats from '../../components/PanelStats';
import PanelHeader from '../../components/PanelHeader';

const RecyclerDashboard: React.FC = () => {
  const navigate = useNavigate();
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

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
          pendingPayments: data.revenue?.pending || 0,
          monthlyGrowth: data.orders?.recent || 0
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
    pendingPayments: 0,
    monthlyGrowth: 0
  });

  const [recentOrders, setRecentOrders] = useState<any[]>([]);

  return (
    <div className="min-h-screen bg-night-950 flex">
      <RecyclerSidebar />
      <div className="flex min-w-0 flex-1 flex-col">
        <PanelHeader title="Dashboard" onLogout={handleLogout} isLoggingOut={isLoggingOut} />

        {/* Main Content */}
        <main className="flex-1 px-4 py-6 md:p-8">
          <div className="max-w-5xl">
            {isLoading && <p className="py-16 text-center text-night-400">Loading…</p>}

            {error && (
              <div role="alert" className="py-16 text-center">
                <p className="text-red-300">{error}</p>
                <button type="button" onClick={fetchDashboardData} className="btn-outline mt-5">Try again</button>
              </div>
            )}

            {!isLoading && !error && (
            <>
            <PanelStats
              items={[
                { label: 'Devices bought', value: stats.totalDevicesPurchased },
                { label: 'Active orders', value: stats.activeOrders, onClick: () => navigate('/recycler/orders') },
                { label: 'Pending payments', value: `£${Math.round(stats.pendingPayments).toLocaleString()}` },
                { label: 'Paid out', value: `£${Math.round(stats.totalPayout).toLocaleString()}` },
              ]}
            />

            <div className="flex items-baseline justify-between">
              <h2 className="font-display text-lg font-bold text-white">Recent orders</h2>
              <button type="button" onClick={() => navigate('/recycler/orders')} className="link-underline text-sm">
                View all
              </button>
            </div>
            {recentOrders.length === 0 ? (
              <p className="mt-4 text-night-400">No orders yet.</p>
            ) : (
              <div className="mt-2 overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="text-night-400">
                    <tr className="border-b border-white/[0.08]">
                      <th className="py-3 pr-6 font-medium">Order</th>
                      <th className="py-3 pr-6 font-medium">Device</th>
                      <th className="py-3 pr-6 font-medium">Customer</th>
                      <th className="py-3 pr-6 font-medium">Price</th>
                      <th className="py-3 pr-6 font-medium">Status</th>
                      <th className="py-3 font-medium">Date</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/[0.06] text-night-200">
                    {recentOrders.map((order) => (
                      <tr key={order._id || order.id} className="whitespace-nowrap">
                        <td className="py-4 pr-6">{order.orderNumber || order.id}</td>
                        <td className="py-4 pr-6 text-white">{order.deviceId?.name || order.deviceName || 'Device'}</td>
                        <td className="py-4 pr-6">{order.customerName || order.customer?.name || 'Customer'}</td>
                        <td className="py-4 pr-6 font-semibold text-white">£{order.amount || 0}</td>
                        <td className="py-4 pr-6">
                          <StatusText status={order.status} />
                        </td>
                        <td className="py-4">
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
            </>
            )}
          </div>
        </main>
      </div>
    </div>
  );
};

export default RecyclerDashboard;
