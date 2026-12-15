import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, User, Mail, Phone, MapPin, Calendar, Package } from 'lucide-react';
import AdminSidebar from '../../components/AdminSidebar';
import { adminAPI } from '../../services/api';

interface CustomerData {
  id: string;
  name: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  postcode: string;
  totalOrders: number;
  totalEarned: number;
  lastOrderDate: string;
  joinedDate: string;
  orderFrequency: string;
  orders: Order[];
}

interface Order {
  id: string;
  orderNumber: string;
  device: string;
  amount: number;
  status: string;
  recycler: string;
  createdAt: string;
}

const CustomerDetails: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const [loading, setLoading] = useState(true);
  const [customerData, setCustomerData] = useState<CustomerData | null>(null);

  useEffect(() => {
    loadCustomerData();
  }, [id]);

  const loadCustomerData = async () => {
    if (!id) return;
    
    try {
      setLoading(true);
      const response: any = await adminAPI.customers.getById(id);
      const data = response.data;
      
      // Determine order frequency
      let orderFrequency = 'First Time';
      const totalOrders = data.stats.totalOrders;
      if (totalOrders > 8) orderFrequency = 'Weekly';
      else if (totalOrders > 5) orderFrequency = 'Bi-weekly';
      else if (totalOrders > 2) orderFrequency = 'Monthly';
      else if (totalOrders > 1) orderFrequency = 'Occasionally';
      
      setCustomerData({
        id: data.customer.id,
        name: data.customer.name,
        email: data.customer.email,
        phone: data.customer.phone,
        address: data.customer.address,
        city: data.customer.city,
        postcode: data.customer.postcode,
        totalOrders: data.stats.totalOrders,
        totalEarned: data.stats.totalEarned,
        lastOrderDate: data.orders[0]?.createdAt || '',
        joinedDate: data.customer.joinedDate,
        orderFrequency,
        orders: data.orders || [],
      });
    } catch (error) {
      console.error('Error loading customer:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    const colors = {
      pending: 'bg-amber-500/15 text-amber-300',
      confirmed: 'bg-night-800 text-night-200',
      collected: 'bg-night-800 text-night-200',
      completed: 'bg-brand/15 text-brand',
      cancelled: 'bg-red-500/15 text-red-300',
    };
    return colors[status as keyof typeof colors] || 'bg-night-850 text-night-200';
  };

  const getFrequencyColor = (frequency: string) => {
    switch (frequency) {
      case 'Weekly':
        return 'bg-brand/15 text-brand';
      case 'Bi-weekly':
        return 'bg-night-800 text-night-200';
      case 'Monthly':
        return 'bg-night-800 text-night-200';
      case 'Occasionally':
        return 'bg-amber-500/15 text-amber-300';
      case 'First Time':
        return 'bg-night-850 text-night-200';
      default:
        return 'bg-night-850 text-night-200';
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-night-950 lg:flex">
        <AdminSidebar />
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <div className="w-8 h-8 border-2 border-brand border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
            <p className="text-night-300">Loading customer details...</p>
          </div>
        </div>
      </div>
    );
  }

  if (!customerData) {
    return (
      <div className="min-h-screen bg-night-950 lg:flex">
        <AdminSidebar />
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <p className="text-night-300">Customer not found</p>
          </div>
        </div>
      </div>
    );
  }

  const averageOrderValue = customerData.totalEarned / customerData.totalOrders;

  return (
    <div className="min-h-screen bg-night-950 lg:flex">
      <AdminSidebar />
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Header */}
        <header className="z-30 lg:sticky lg:top-0 border-b border-night-800 bg-night-950">
          <div className="flex h-[76px] flex-col justify-center px-4 lg:px-8">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <button
                  onClick={() => navigate('/panel/customers')}
                  className="p-2 hover:bg-white/[0.07] rounded-lg transition-colors"
                >
                  <ArrowLeft className="w-5 h-5 text-night-300" />
                </button>
                <div>
                  <h1 className="text-xl font-semibold text-white">Customer Details</h1>
                  <p className="mt-0.5 text-sm text-night-400">{customerData.email}</p>
                </div>
              </div>
            </div>
          </div>
        </header>

        {/* Main Content */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          <div className="max-w-7xl mx-auto space-y-6">
            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              <div className="bg-night-900 rounded-xl border border-night-800 p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-night-300 mb-1">Total Orders</p>
                    <p className="text-3xl font-semibold text-night-50">{customerData.totalOrders}</p>
                  </div>
                </div>
              </div>

              <div className="bg-night-900 rounded-xl border border-night-800 p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-night-300 mb-1">Total Earned</p>
                    <p className="text-3xl font-semibold text-night-50">£{Math.round(customerData.totalEarned).toLocaleString()}</p>
                  </div>
                </div>
              </div>

              <div className="bg-night-900 rounded-xl border border-night-800 p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-night-300 mb-1">Avg Order Value</p>
                    <p className="text-3xl font-semibold text-night-50">£{averageOrderValue.toFixed(0)}</p>
                  </div>
                </div>
              </div>

              <div className="bg-night-900 rounded-xl border border-night-800 p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-night-300 mb-1">Frequency</p>
                    <span className={`inline-flex px-3 py-1 rounded-full text-sm font-semibold ${getFrequencyColor(customerData.orderFrequency)}`}>
                      {customerData.orderFrequency}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Customer Information */}
            <div className="bg-night-900 rounded-xl border border-night-800 overflow-hidden">
              <div className="bg-night-900 border border-night-800 px-6 py-4">
                <div className="flex items-center space-x-3">
                  <User className="w-5 h-5 text-night-400" />
                  <h2 className="text-lg font-semibold text-white">Personal Information</h2>
                </div>
              </div>
              <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-semibold text-night-200 mb-2">Full Name</label>
                  <div className="flex items-center space-x-2">
                    <User className="w-5 h-5 text-night-500" />
                    <p className="text-white font-semibold">{customerData.name}</p>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-night-200 mb-2">Email Address</label>
                  <div className="flex items-center space-x-2">
                    <Mail className="w-5 h-5 text-night-500" />
                    <p className="text-white">{customerData.email}</p>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-night-200 mb-2">Phone Number</label>
                  <div className="flex items-center space-x-2">
                    <Phone className="w-5 h-5 text-night-500" />
                    <p className="text-white">{customerData.phone}</p>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-night-200 mb-2">Member Since</label>
                  <div className="flex items-center space-x-2">
                    <Calendar className="w-5 h-5 text-night-500" />
                    <p className="text-white">
                      {customerData.joinedDate ? new Date(customerData.joinedDate).toLocaleDateString('en-GB', { 
                        year: 'numeric', 
                        month: 'long', 
                        day: 'numeric' 
                      }) : 'N/A'}
                    </p>
                  </div>
                </div>

                <div className="md:col-span-2">
                  <label className="block text-sm font-semibold text-night-200 mb-2">Full Address</label>
                  <div className="flex items-start space-x-2">
                    <MapPin className="w-5 h-5 text-night-500 mt-1" />
                    <p className="text-white">{customerData.address}, {customerData.city}, {customerData.postcode}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Order History */}
            <div className="bg-night-900 rounded-xl border border-night-800 overflow-hidden">
              <div className="bg-night-900 border border-night-800 px-6 py-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <Package className="w-5 h-5 text-night-400" />
                    <h2 className="text-lg font-semibold text-white">Order History</h2>
                  </div>
                  <span className="text-white/90 text-sm">{customerData.orders.length} orders</span>
                </div>
              </div>
              <div className="p-6">
                <div className="space-y-4">
                  {customerData.orders.map((order) => (
                    <div
                      key={order.id}
                      className="flex items-center justify-between p-4 border border-night-800 rounded-xl hover:border-night-600 transition-colors"
                    >
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <h3 className="font-semibold text-white">{order.orderNumber}</h3>
                          <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getStatusColor(order.status)}`}>
                            {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                          </span>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-2 text-sm">
                          <div>
                            <span className="text-night-400">Device: </span>
                            <span className="font-semibold text-white">{order.device}</span>
                          </div>
                          <div>
                            <span className="text-night-400">Recycler: </span>
                            <span className="font-semibold text-white">{order.recycler}</span>
                          </div>
                          <div>
                            <span className="text-night-400">Date: </span>
                            <span className="font-semibold text-white">
                              {new Date(order.createdAt).toLocaleDateString('en-GB', { year: 'numeric', month: '2-digit', day: '2-digit' })}
                            </span>
                          </div>
                        </div>
                      </div>
                      <div className="text-right ml-4">
                        <p className="text-2xl font-semibold text-brand">£{order.amount?.toLocaleString() || 0}</p>
                        <button
                          onClick={() => navigate(`/panel/orders/${order.id}`)}
                          className="text-sm text-night-200 hover:text-white font-semibold mt-1"
                        >
                          View Order
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};

export default CustomerDetails;
