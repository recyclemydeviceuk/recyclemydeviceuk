import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import AdminSidebar from '../../components/AdminSidebar';
import PanelDetails from '../../components/PanelDetails';
import StatusText from '../../components/StatusText';
import PanelStats from '../../components/PanelStats';
import PanelHeader from '../../components/PanelHeader';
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

  if (loading) {
    return (
      <div className="min-h-screen bg-night-950 flex">
        <AdminSidebar />
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <p className="text-night-400">Loading…</p>
          </div>
        </div>
      </div>
    );
  }

  if (!customerData) {
    return (
      <div className="min-h-screen bg-night-950 flex">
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
    <div className="min-h-screen bg-night-950 flex">
      <AdminSidebar />
      <div className="flex min-w-0 flex-1 flex-col">
        <PanelHeader title={customerData.name} backTo="/panel/customers" />

        {/* Main Content */}
        <main className="flex-1 px-4 py-6 md:p-8">
          <div className="max-w-3xl">
            <PanelStats
              items={[
                { label: 'Orders', value: customerData.totalOrders },
                { label: 'Earned', value: `£${Math.round(customerData.totalEarned).toLocaleString()}` },
                { label: 'Average order', value: `£${averageOrderValue.toFixed(0)}` },
              ]}
            />

            <PanelDetails
              items={[
                { label: 'Email', value: customerData.email },
                { label: 'Phone', value: customerData.phone },
                { label: 'Address', value: [customerData.address, customerData.city, customerData.postcode].filter(Boolean).join(', ') },
              ]}
            />

            <h2 className="mt-12 font-display text-lg font-bold text-white">Orders</h2>
            <ul className="mt-2 divide-y divide-white/[0.06]">
              {customerData.orders.map((order) => (
                <li key={order.id} className="flex flex-wrap items-center gap-x-5 gap-y-1.5 py-4 sm:flex-nowrap">
                  <div className="min-w-[80%] flex-1 sm:min-w-0">
                    <p className="truncate font-medium text-white">{order.device}</p>
                    <p className="mt-0.5 truncate text-sm text-night-400">{order.orderNumber}, {order.recycler}</p>
                  </div>
                  <StatusText status={order.status} />
                  <p className="font-semibold text-white sm:w-16 sm:text-right">£{order.amount?.toLocaleString() || 0}</p>
                  <button
                    type="button"
                    onClick={() => navigate(`/panel/orders/${order.id}`)}
                    className="text-sm text-brand hover:text-brand-200"
                  >
                    View
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </main>
      </div>
    </div>
  );
};

export default CustomerDetails;
