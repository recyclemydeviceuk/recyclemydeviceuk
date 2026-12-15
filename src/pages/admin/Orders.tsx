import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import AdminSidebar from '../../components/AdminSidebar';
import StatusText from '../../components/StatusText';
import PanelStats from '../../components/PanelStats';
import PanelHeader from '../../components/PanelHeader';
import Pagination from '../../components/Pagination';
import { adminAPI } from '../../services/api';

interface Order {
  _id: string;
  orderNumber: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  deviceId?: {
    _id: string;
    name: string;
  };
  recyclerId?: {
    _id: string;
    companyName: string;
    email?: string;
  };
  deviceCondition: string;
  storage?: string;
  amount: number;
  status: string;
  paymentStatus: string;
  createdAt: string;
  counterOffer?: {
    _id: string;
    status: string;
    amendedPrice: number;
    originalPrice: number;
    createdAt: string;
  };
}

const Orders: React.FC = () => {
  const navigate = useNavigate();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [paymentFilter, setPaymentFilter] = useState('all');
  const [orderStatuses, setOrderStatuses] = useState<any[]>([]);
  const [paymentStatuses, setPaymentStatuses] = useState<any[]>([]);
  const [stats, setStats] = useState({
    total: 0,
    pending: 0,
    revenue: 0
  });
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    pages: 0
  });
  const [selectedOrders, setSelectedOrders] = useState<string[]>([]);
  const [bulkStatus, setBulkStatus] = useState('');
  const [isBulkUpdating, setIsBulkUpdating] = useState(false);

  // Debounce search query
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchQuery);
    }, 500);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  // Fetch statuses on mount
  useEffect(() => {
    fetchStatuses();
  }, []);

  // Fetch orders when filters or page change
  useEffect(() => {
    fetchOrders();
  }, [statusFilter, paymentFilter, debouncedSearch, pagination.page]);

  const fetchStatuses = async () => {
    try {
      const [orderStatusRes, paymentStatusRes]: any[] = await Promise.all([
        adminAPI.utilities.getOrderStatuses(),
        adminAPI.utilities.getPaymentStatuses()
      ]);

      if (orderStatusRes.success) {
        setOrderStatuses(orderStatusRes.data);
      }
      if (paymentStatusRes.success) {
        setPaymentStatuses(paymentStatusRes.data);
      }
    } catch (error) {
      console.error('Error fetching statuses:', error);
      // Set default statuses as fallback
      setOrderStatuses([
        { name: 'pending', label: 'Pending' },
        { name: 'confirmed', label: 'Confirmed' },
        { name: 'collected', label: 'Collected' },
        { name: 'completed', label: 'Completed' },
        { name: 'cancelled', label: 'Cancelled' }
      ]);
      setPaymentStatuses([
        { name: 'pending', label: 'Pending' },
        { name: 'paid', label: 'Paid' },
        { name: 'failed', label: 'Failed' }
      ]);
    }
  };

  const fetchOrders = async () => {
    try {
      setLoading(true);
      const params: any = {
        page: pagination.page,
        limit: pagination.limit
      };
      if (statusFilter !== 'all') params.status = statusFilter;
      if (paymentFilter !== 'all') params.paymentStatus = paymentFilter;
      if (debouncedSearch) params.search = debouncedSearch;

      const response: any = await adminAPI.orders.getAll(params);
      
      if (response.success) {
        setOrders(response.data);
        
        // Use backend stats (total revenue from all completed+paid orders)
        if (response.stats) {
          setStats({
            total: response.stats.totalOrders,
            pending: response.stats.pendingOrders,
            revenue: response.stats.totalRevenue
          });
        }
        
        // Update pagination
        if (response.pagination) {
          setPagination(response.pagination);
        }
      }
    } catch (error: any) {
      console.error('Error fetching orders:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleExport = async () => {
    try {
      const response: any = await adminAPI.orders.exportOrders();
      if (response.success) {
        // Convert to CSV and download
        const csvContent = convertToCSV(response.data);
        downloadCSV(csvContent, `orders-${new Date().toISOString().split('T')[0]}.csv`);
      }
    } catch (error) {
      console.error('Error exporting orders:', error);
      alert('Failed to export orders');
    }
  };

  const convertToCSV = (data: any[]) => {
    if (data.length === 0) return '';
    const headers = Object.keys(data[0]).join(',');
    const rows = data.map(row => Object.values(row).join(','));
    return [headers, ...rows].join('\n');
  };

  const downloadCSV = (content: string, filename: string) => {
    const blob = new Blob([content], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    window.URL.revokeObjectURL(url);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this order?')) return;
    
    try {
      await adminAPI.orders.delete(id);
      fetchOrders();
    } catch (error) {
      console.error('Error deleting order:', error);
      alert('Failed to delete order');
    }
  };

  const handleSelectAll = () => {
    if (selectedOrders.length === orders.length) {
      setSelectedOrders([]);
    } else {
      setSelectedOrders(orders.map(order => order._id));
    }
  };

  const handleSelectOrder = (orderId: string) => {
    setSelectedOrders(prev => 
      prev.includes(orderId) 
        ? prev.filter(id => id !== orderId)
        : [...prev, orderId]
    );
  };

  const handleBulkUpdate = async () => {
    if (selectedOrders.length === 0) {
      alert('Please select at least one order');
      return;
    }
    if (!bulkStatus) {
      alert('Please select a status');
      return;
    }
    if (!confirm(`Update ${selectedOrders.length} orders to "${bulkStatus}"?`)) return;

    setIsBulkUpdating(true);
    try {
      const response: any = await adminAPI.orders.bulkUpdate(selectedOrders, bulkStatus);
      if (response.success) {
        alert(`${response.modifiedCount} orders updated successfully`);
        setSelectedOrders([]);
        setBulkStatus('');
        fetchOrders();
      }
    } catch (error: any) {
      console.error('Bulk update error:', error);
      alert(error.response?.data?.message || 'Failed to update orders');
    } finally {
      setIsBulkUpdating(false);
    }
  };

  const handleLogout = () => {
    sessionStorage.removeItem('adminAuth');
    sessionStorage.removeItem('adminEmail');
    sessionStorage.removeItem('adminToken');
    navigate('/panel/login');
  };

  return (
    <div className="min-h-screen bg-night-950 flex">
      <AdminSidebar />
      <div className="flex min-w-0 flex-1 flex-col">
        <PanelHeader title="Orders" onLogout={handleLogout} />

        {/* Main Content */}
        <main className="flex-1 px-4 py-6 md:p-8">
          <div className="max-w-5xl">
            <PanelStats
              items={[
                { label: 'Orders', value: stats.total },
                { label: 'Pending', value: stats.pending },
                { label: 'Revenue', value: `£${Math.floor(stats.revenue).toLocaleString()}` },
              ]}
            />

            <div className="flex flex-col gap-3 md:flex-row">
              <input
                type="text"
                placeholder="Search orders"
                aria-label="Search orders"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="field flex-1"
              />
              <select
                value={statusFilter}
                aria-label="Order status"
                onChange={(e) => setStatusFilter(e.target.value)}
                className="field md:w-44"
              >
                <option value="all">All statuses</option>
                {orderStatuses.map((status) => (
                  <option key={status.name} value={status.name}>
                    {status.label || status.name.charAt(0).toUpperCase() + status.name.slice(1)}
                  </option>
                ))}
              </select>
              <select
                value={paymentFilter}
                aria-label="Payment status"
                onChange={(e) => setPaymentFilter(e.target.value)}
                className="field md:w-44"
              >
                <option value="all">All payments</option>
                {paymentStatuses.map((status) => (
                  <option key={status.name} value={status.name}>
                    {status.label || status.name.charAt(0).toUpperCase() + status.name.slice(1)}
                  </option>
                ))}
              </select>
              <button type="button" onClick={handleExport} className="btn-outline">
                Export
              </button>
            </div>

            {loading ? (
              <p className="py-16 text-center text-night-400">Loading orders…</p>
            ) : orders.length === 0 ? (
              <p className="py-16 text-center text-night-400">No orders found.</p>
            ) : (
              <>
                {/* Select all, and the bulk update once something is selected */}
                <div className="mt-5 flex min-h-10 flex-wrap items-center gap-3 text-sm text-night-400">
                  <label className="mr-auto flex cursor-pointer items-center gap-4">
                    <input
                      type="checkbox"
                      checked={selectedOrders.length === orders.length}
                      onChange={handleSelectAll}
                      className="h-4 w-4 cursor-pointer accent-brand"
                    />
                    {selectedOrders.length > 0 ? `${selectedOrders.length} selected` : 'Select all'}
                  </label>
                  {selectedOrders.length > 0 && (
                    <>
                      <select
                        value={bulkStatus}
                        aria-label="New status"
                        onChange={(e) => setBulkStatus(e.target.value)}
                        className="field !w-44 !py-2"
                      >
                        <option value="">Choose status</option>
                        {orderStatuses.map((status) => (
                          <option key={status.name} value={status.name}>
                            {status.label || status.name.charAt(0).toUpperCase() + status.name.slice(1)}
                          </option>
                        ))}
                      </select>
                      <button
                        type="button"
                        onClick={handleBulkUpdate}
                        disabled={!bulkStatus || isBulkUpdating}
                        className="btn-accent !px-5 !py-2"
                      >
                        {isBulkUpdating ? 'Updating…' : 'Update'}
                      </button>
                    </>
                  )}
                </div>

                <ul className="mt-2 divide-y divide-white/[0.06] border-t border-white/[0.06]">
                  {orders.map((order) => (
                    <li key={order._id} className="flex flex-wrap items-center gap-x-4 gap-y-1.5 py-4 sm:flex-nowrap">
                      <input
                        type="checkbox"
                        checked={selectedOrders.includes(order._id)}
                        onChange={() => handleSelectOrder(order._id)}
                        aria-label={`Select order ${order.orderNumber}`}
                        className="h-4 w-4 flex-shrink-0 cursor-pointer accent-brand"
                      />
                      <div className="min-w-[80%] flex-1 sm:min-w-0">
                        <p className="truncate font-medium text-white">
                          {[order.deviceId?.name || 'Device removed', order.storage].filter(Boolean).join(', ')}
                        </p>
                        <p className="mt-0.5 truncate text-sm text-night-400">
                          {order.orderNumber}, {order.customerName}
                        </p>
                      </div>
                      <p className="hidden w-36 truncate text-sm text-night-300 lg:block">{order.recyclerId?.companyName || 'No recycler'}</p>
                      <StatusText
                        status={order.counterOffer?.status === 'pending' ? 'counter_offer_pending' : order.status}
                      />
                      <p className="font-semibold text-white sm:w-16 sm:text-right">£{Math.floor(order.amount)}</p>
                      <button
                        type="button"
                        onClick={() => navigate(`/panel/orders/${order._id}`)}
                        className="text-sm text-brand hover:text-brand-200"
                      >
                        View
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(order._id)}
                        className="text-sm text-night-400 hover:text-red-300"
                      >
                        Delete
                      </button>
                    </li>
                  ))}
                </ul>
              </>
            )}

            <Pagination
              currentPage={pagination.page}
              totalPages={pagination.pages}
              onPageChange={(page) => setPagination((prev) => ({ ...prev, page }))}
            />
          </div>
        </main>
      </div>
    </div>
  );
};

export default Orders;
