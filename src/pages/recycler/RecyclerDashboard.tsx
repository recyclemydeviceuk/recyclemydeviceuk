import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { recyclerAuthService } from '../../services/recyclerAuth';
import { recyclerAPI } from '../../services/api';
import { 
  LogOut, 
  Smartphone, 
  ShoppingBag, 
  TrendingUp, 
  PoundSterling,
  Package,
  Clock,
  ArrowUpRight,
  Calendar,
  Users,
  CheckCircle2,
  AlertCircle,
  ArrowRight,
  BarChart3,
  Settings,
  Search,
  Check
} from 'lucide-react';
import RecyclerSidebar from '../../components/RecyclerSidebar';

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

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'completed':
        return 'bg-brand/15 text-brand border-brand/25';
      case 'pending':
        return 'bg-yellow-500/15 text-yellow-300 border-yellow-500/25';
      case 'processing':
        return 'bg-blue-500/15 text-blue-300 border-blue-400/25';
      default:
        return 'bg-white/[0.05] text-night-200 border-white/[0.08]';
    }
  };

  return (
    <div className="min-h-screen bg-night-950 flex">
      <RecyclerSidebar />
      <div className="flex-1 flex flex-col">
        {/* Enhanced Header */}
        <header className="sticky top-0 z-30 border-b border-white/[0.06] bg-night-950/75 backdrop-blur-xl">
          <div className="px-8 py-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-6">
                <div className="relative">
                  <div className="w-16 h-16 bg-brand/10 ring-1 ring-inset ring-brand/20 rounded-2xl flex items-center justify-center shadow-lg transform hover:scale-105 transition-transform">
                    <BarChart3 className="w-8 h-8 text-brand" />
                  </div>
                  <div className="absolute -bottom-1 -right-1 w-6 h-6 bg-brand/15 rounded-full border-3 border-night-900 flex items-center justify-center">
                    <Check className="w-4 h-4 text-white font-bold" />
                  </div>
                </div>
                <div>
                  <h1 className="text-3xl font-bold bg-gradient-to-r from-white to-brand bg-clip-text text-transparent">Dashboard</h1>
                  <p className="text-sm text-night-300 mt-1.5 flex items-center gap-2">
                    <span className="w-2 h-2 bg-brand rounded-full animate-pulse"></span>
                    Welcome back, <span className="font-semibold text-night-50">{recyclerEmail?.split('@')[0] || 'Partner'}</span>
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <button className="p-3 bg-night-900 hover:bg-white/[0.04] rounded-xl border border-white/[0.08] hover:border-white/20 transition-all shadow-sm hover:shadow-md">
                  <Search className="w-5 h-5 text-night-300" />
                </button>
                <button
                  onClick={handleLogout}
                  disabled={isLoggingOut}
                  className="border border-white/10 bg-white/[0.03] text-night-200 hover:border-red-500/40 hover:bg-red-500/10 hover:text-red-300 flex items-center gap-2 px-5 py-3 rounded-xl transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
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
        <main className="flex-1 overflow-y-auto p-8">
          <div className="max-w-7xl mx-auto space-y-8">
            {/* Loading State */}
            {isLoading && (
              <div className="flex items-center justify-center py-20">
                <div className="flex flex-col items-center gap-4">
                  <div className="w-16 h-16 border-4 border-brand border-t-transparent rounded-full animate-spin"></div>
                  <p className="text-night-300 font-semibold">Loading dashboard data...</p>
                </div>
              </div>
            )}

            {/* Error State */}
            {error && (
              <div className="bg-gradient-to-r from-red-500/10 to-red-500/5 border border-red-500/25 rounded-2xl p-6">
                <div className="flex items-center gap-3">
                  <AlertCircle className="w-6 h-6 text-red-400" />
                  <div>
                    <h3 className="font-bold text-red-200">Error Loading Dashboard</h3>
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
            {/* Performance Overview Banner */}
            <div className="relative overflow-hidden rounded-3xl bg-brand p-8 text-night-950">
              <div className="absolute top-0 right-0 w-72 h-72 bg-white/40 rounded-full -mr-24 -mt-32 blur-3xl"></div>
              <div className="bg-grid absolute inset-0 opacity-30"></div>
              <div className="relative z-10">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-3xl font-bold text-night-950 mb-2">Your Performance This Month</h2>
                    <p className="text-night-800 text-sm">You're doing great! Keep up the excellent work.</p>
                  </div>
                  <div className="flex items-center gap-2 px-4 py-2 bg-night-950 rounded-xl">
                    <TrendingUp className="w-5 h-5 text-brand" />
                    <span className="text-xl font-bold text-white">+{stats.monthlyGrowth}%</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Enhanced Stats Grid */}
            <div>
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-bold text-night-50">Key Metrics</h2>
                <button className="text-sm text-brand hover:text-brand font-semibold flex items-center gap-1 transition-colors">
                  View Details <ArrowRight className="w-4 h-4" />
                </button>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {/* Total Devices */}
                <div className="group relative overflow-hidden bg-gradient-to-br from-white/[0.05] to-white/[0.02] rounded-2xl border border-purple-400/25 hover:border-purple-400/45 shadow-lg hover:shadow-2xl transition-all duration-300 cursor-pointer transform hover:-translate-y-1">
                  <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-purple-400/20 to-purple-400/10 rounded-full -mr-16 -mt-16 blur-2xl"></div>
                  <div className="relative z-10 p-6">
                    <div className="flex items-center justify-between mb-4">
                      <div className="w-14 h-14 bg-brand/10 ring-1 ring-inset ring-brand/20 rounded-2xl flex items-center justify-center shadow-lg">
                        <Smartphone className="w-7 h-7 text-brand" />
                      </div>
                      <div className="flex items-center gap-1 px-3 py-1.5 bg-purple-500/10 rounded-lg border border-purple-400/25">
                        <ArrowUpRight className="w-3 h-3 text-purple-400" />
                        <span className="text-xs font-bold text-purple-400">+{stats.monthlyGrowth}%</span>
                      </div>
                    </div>
                    <p className="text-xs font-semibold text-night-400 uppercase tracking-wider mb-2">Total Devices</p>
                    <p className="text-3xl font-bold bg-gradient-to-r from-white to-brand bg-clip-text text-transparent mb-1">{stats.totalDevicesPurchased}</p>
                    <p className="text-xs text-night-400">Purchased this month</p>
                  </div>
                </div>

                {/* Total Payout */}
                <div className="group relative overflow-hidden bg-gradient-to-br from-white/[0.05] to-white/[0.02] rounded-2xl border border-brand/25 hover:border-brand/45 shadow-lg hover:shadow-2xl transition-all duration-300 cursor-pointer transform hover:-translate-y-1">
                  <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-brand/20 to-brand/10 rounded-full -mr-16 -mt-16 blur-2xl"></div>
                  <div className="relative z-10 p-6">
                    <div className="flex items-center justify-between mb-4">
                      <div className="w-14 h-14 bg-brand/10 ring-1 ring-inset ring-brand/20 rounded-2xl flex items-center justify-center shadow-lg">
                        <PoundSterling className="w-7 h-7 text-brand" />
                      </div>
                      <div className="px-3 py-1.5 bg-brand/10 rounded-lg border border-brand/25">
                        <span className="text-xs font-bold text-brand">Active</span>
                      </div>
                    </div>
                    <p className="text-xs font-semibold text-night-400 uppercase tracking-wider mb-2">Total Payout</p>
                    <p className="text-3xl font-bold bg-gradient-to-r from-white to-brand bg-clip-text text-transparent mb-1">£{Math.round(stats.totalPayout).toLocaleString()}</p>
                    <p className="text-xs text-night-400">Avg: £{Math.round(stats.averagePrice)} per device</p>
                  </div>
                </div>

                {/* Active Orders */}
                <div className="group relative overflow-hidden bg-gradient-to-br from-white/[0.05] to-white/[0.02] rounded-2xl border border-blue-400/25 hover:border-blue-400/45 shadow-lg hover:shadow-2xl transition-all duration-300 cursor-pointer transform hover:-translate-y-1">
                  <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-blue-400/20 to-blue-400/10 rounded-full -mr-16 -mt-16 blur-2xl"></div>
                  <div className="relative z-10 p-6">
                    <div className="flex items-center justify-between mb-4">
                      <div className="w-14 h-14 bg-brand/10 ring-1 ring-inset ring-brand/20 rounded-2xl flex items-center justify-center shadow-lg">
                        <ShoppingBag className="w-7 h-7 text-brand" />
                      </div>
                      <div className="flex items-center gap-1 px-3 py-1.5 bg-blue-500/10 rounded-lg border border-blue-400/25">
                        <CheckCircle2 className="w-3 h-3 text-blue-400" />
                        <span className="text-xs font-bold text-blue-400">{stats.completedOrders}</span>
                      </div>
                    </div>
                    <p className="text-xs font-semibold text-night-400 uppercase tracking-wider mb-2">Active Orders</p>
                    <p className="text-3xl font-bold bg-gradient-to-r from-white to-brand bg-clip-text text-transparent mb-1">{stats.activeOrders}</p>
                    <p className="text-xs text-night-400">{stats.completedOrders} completed orders</p>
                  </div>
                </div>

                {/* Pending Payments */}
                <div className="group relative overflow-hidden bg-gradient-to-br from-white/[0.05] to-white/[0.02] rounded-2xl border border-orange-500/25 hover:border-orange-500/45 shadow-lg hover:shadow-2xl transition-all duration-300 cursor-pointer transform hover:-translate-y-1">
                  <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-orange-400/20 to-orange-500/10 rounded-full -mr-16 -mt-16 blur-2xl"></div>
                  <div className="relative z-10 p-6">
                    <div className="flex items-center justify-between mb-4">
                      <div className="w-14 h-14 bg-orange-500/15 ring-1 ring-inset ring-orange-500/25 rounded-2xl flex items-center justify-center shadow-lg">
                        <Clock className="w-7 h-7 text-orange-300" />
                      </div>
                      <div className="flex items-center gap-1 px-3 py-1.5 bg-orange-500/10 rounded-lg border border-orange-500/25">
                        <AlertCircle className="w-3 h-3 text-orange-400" />
                        <span className="text-xs font-bold text-orange-400">Pending</span>
                      </div>
                    </div>
                    <p className="text-xs font-semibold text-night-400 uppercase tracking-wider mb-2">Pending Payments</p>
                    <p className="text-3xl font-bold bg-gradient-to-r from-white to-brand bg-clip-text text-transparent mb-1">£{Math.round(stats.pendingPayments).toLocaleString()}</p>
                    <p className="text-xs text-night-400">Awaiting processing</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Quick Actions */}
            <div>
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-bold text-night-50">Quick Actions</h2>
                <button className="text-sm text-night-400 hover:text-night-200 font-semibold flex items-center gap-1 transition-colors">
                  Customize <Settings className="w-4 h-4" />
                </button>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <button 
                  onClick={() => navigate('/recycler/devices-accepted')}
                  className="group relative overflow-hidden bg-gradient-to-br from-white/[0.05] to-white/[0.02] rounded-2xl border border-white/[0.08] hover:border-purple-400/45 hover:shadow-2xl transition-all duration-300 text-left transform hover:-translate-y-1"
                >
                  <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-purple-400/10 to-transparent rounded-full -mr-16 -mt-16 blur-2xl group-hover:from-purple-400/20 transition-all"></div>
                  <div className="relative z-10 p-6">
                    <div className="w-14 h-14 bg-brand/10 ring-1 ring-inset ring-brand/20 rounded-2xl flex items-center justify-center mb-4 shadow-lg group-hover:shadow-xl transition-shadow">
                      <Package className="w-7 h-7 text-brand" />
                    </div>
                    <h3 className="text-lg font-bold text-night-50 mb-2 group-hover:text-purple-200 transition-colors">View Devices</h3>
                    <p className="text-sm text-night-300 mb-4">Browse all purchased devices</p>
                    <div className="flex items-center gap-2 text-purple-400 font-semibold text-sm">
                      <span>Explore</span>
                      <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                    </div>
                  </div>
                </button>

                <button 
                  onClick={() => navigate('/recycler/orders')}
                  className="group relative overflow-hidden bg-gradient-to-br from-white/[0.05] to-white/[0.02] rounded-2xl border border-white/[0.08] hover:border-blue-400/45 hover:shadow-2xl transition-all duration-300 text-left transform hover:-translate-y-1"
                >
                  <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-blue-400/10 to-transparent rounded-full -mr-16 -mt-16 blur-2xl group-hover:from-blue-400/20 transition-all"></div>
                  <div className="relative z-10 p-6">
                    <div className="w-14 h-14 bg-brand/10 ring-1 ring-inset ring-brand/20 rounded-2xl flex items-center justify-center mb-4 shadow-lg group-hover:shadow-xl transition-shadow">
                      <ShoppingBag className="w-7 h-7 text-brand" />
                    </div>
                    <h3 className="text-lg font-bold text-night-50 mb-2 group-hover:text-blue-200 transition-colors">View Orders</h3>
                    <p className="text-sm text-night-300 mb-4">Manage customer orders</p>
                    <div className="flex items-center gap-2 text-blue-400 font-semibold text-sm">
                      <span>View All</span>
                      <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                    </div>
                  </div>
                </button>

                <button 
                  onClick={() => navigate('/recycler/profile')}
                  className="group relative overflow-hidden bg-gradient-to-br from-white/[0.05] to-white/[0.02] rounded-2xl border border-white/[0.08] hover:border-brand/45 hover:shadow-2xl transition-all duration-300 text-left transform hover:-translate-y-1"
                >
                  <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-brand/10 to-transparent rounded-full -mr-16 -mt-16 blur-2xl group-hover:from-brand/20 transition-all"></div>
                  <div className="relative z-10 p-6">
                    <div className="w-14 h-14 bg-brand/10 ring-1 ring-inset ring-brand/20 rounded-2xl flex items-center justify-center mb-4 shadow-lg group-hover:shadow-xl transition-shadow">
                      <Users className="w-7 h-7 text-brand" />
                    </div>
                    <h3 className="text-lg font-bold text-night-50 mb-2 group-hover:text-brand transition-colors">Manage Profile</h3>
                    <p className="text-sm text-night-300 mb-4">Update company details</p>
                    <div className="flex items-center gap-2 text-brand font-semibold text-sm">
                      <span>Configure</span>
                      <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                    </div>
                  </div>
                </button>
              </div>
            </div>

            {/* Recent Orders */}
            <div>
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-bold text-night-50">Recent Orders</h2>
                <button 
                  onClick={() => navigate('/recycler/orders')}
                  className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-brand/10 to-brand/10 hover:from-brand/20 hover:to-brand/20 text-brand rounded-xl font-semibold text-sm border border-brand/30 transition-all shadow-sm hover:shadow-md"
                >
                  View All
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
              <div className="bg-gradient-to-br from-white/[0.05] to-white/[0.02] rounded-3xl shadow-xl border border-white/[0.08] overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-gradient-to-r from-white/[0.05] to-white/[0.02] border-b border-white/[0.08]">
                      <tr>
                        <th className="px-6 py-4 text-left text-xs font-bold text-night-200 uppercase tracking-wider">Order ID</th>
                        <th className="px-6 py-4 text-left text-xs font-bold text-night-200 uppercase tracking-wider">Device</th>
                        <th className="px-6 py-4 text-left text-xs font-bold text-night-200 uppercase tracking-wider">Customer</th>
                        <th className="px-6 py-4 text-left text-xs font-bold text-night-200 uppercase tracking-wider">Price</th>
                        <th className="px-6 py-4 text-left text-xs font-bold text-night-200 uppercase tracking-wider">Status</th>
                        <th className="px-6 py-4 text-left text-xs font-bold text-night-200 uppercase tracking-wider">Date</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/[0.08]">
                      {recentOrders.map((order, index) => (
                        <tr 
                          key={order._id || order.id} 
                          className="hover:bg-gradient-to-r hover:from-white/[0.05] hover:to-transparent transition-all duration-200 cursor-pointer group"
                          style={{ animationDelay: `${index * 50}ms` }}
                        >
                          <td className="px-6 py-5 whitespace-nowrap">
                            <div className="flex items-center gap-2">
                              <div className="w-8 h-8 bg-gradient-to-br from-white/[0.05] to-white/[0.04] rounded-lg flex items-center justify-center">
                                <ShoppingBag className="w-4 h-4 text-night-300" />
                              </div>
                              <span className="text-sm font-mono font-bold text-night-50">{order.orderNumber || order.id}</span>
                            </div>
                          </td>
                          <td className="px-6 py-5 whitespace-nowrap">
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 bg-gradient-to-br from-blue-500/10 to-blue-500/5 rounded-xl flex items-center justify-center p-1">
                                <img 
                                  src={
                                    order.deviceId?.image || 
                                    order.deviceId?.imageUrl ||
                                    "https://storage.googleapis.com/atomjuice-product-images/apple/iphone-16-pro/default.png"
                                  }
                                  alt={order.deviceId?.name || order.deviceName || 'Device'}
                                  className="w-full h-full object-contain"
                                  onError={(e) => {
                                    e.currentTarget.src = "https://storage.googleapis.com/atomjuice-product-images/apple/iphone-16-pro/default.png";
                                  }}
                                />
                              </div>
                              <span className="text-sm font-semibold text-night-50">{order.deviceId?.name || order.deviceName || 'Device'}</span>
                            </div>
                          </td>
                          <td className="px-6 py-5 whitespace-nowrap">
                            <div className="flex items-center gap-2">
                              <div className="w-8 h-8 bg-gradient-to-br from-purple-500/10 to-purple-500/5 rounded-full flex items-center justify-center">
                                <Users className="w-4 h-4 text-purple-400" />
                              </div>
                              <span className="text-sm font-medium text-night-200">{order.customerName || order.customer?.name || 'Customer'}</span>
                            </div>
                          </td>
                          <td className="px-6 py-5 whitespace-nowrap">
                            <span className="text-base font-bold bg-gradient-to-r from-white to-brand bg-clip-text text-transparent">£{order.amount || 0}</span>
                          </td>
                          <td className="px-6 py-5 whitespace-nowrap">
                            <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold border ${getStatusBadge(order.status)}`}>
                              {order.status === 'completed' && <CheckCircle2 className="w-3 h-3" />}
                              {order.status === 'pending' && <Clock className="w-3 h-3" />}
                              {order.status === 'processing' && <Package className="w-3 h-3" />}
                              {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                            </span>
                          </td>
                          <td className="px-6 py-5 whitespace-nowrap">
                            <div className="flex items-center gap-2">
                              <div className="w-8 h-8 bg-gradient-to-br from-white/[0.05] to-white/[0.04] rounded-lg flex items-center justify-center">
                                <Calendar className="w-4 h-4 text-night-300" />
                              </div>
                              <span className="text-sm font-medium text-night-200">
                                {new Date(order.createdAt || order.date).toLocaleDateString('en-GB', { 
                                  day: 'numeric', 
                                  month: 'short',
                                  year: 'numeric'
                                })}
                              </span>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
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

export default RecyclerDashboard;
