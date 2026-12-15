import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  ShoppingBag, 
  LogOut,
  Search,
  Filter,
  Eye,
  Clock,
  CheckCircle2,
  XCircle,
  Package,
  Truck,
  CreditCard,
  User,
  Calendar,
  ChevronDown,
  ChevronUp,
  Download,
  TrendingUp,
  AlertCircle,
  Phone,
  Check
} from 'lucide-react';
import RecyclerSidebar from '../../components/RecyclerSidebar';
import CounterOfferModal from '../../components/recycler/CounterOfferModal';
import { recyclerAPI } from '../../services/api';
import recyclerAuthService from '../../services/recyclerAuth';

interface OrderDevice {
  name: string;
  storage: string;
  condition: string;
  price: number;
}

interface Order {
  id: string;
  orderNumber: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  devices: OrderDevice[];
  totalAmount: number;
  status: string; // Dynamic from backend
  paymentStatus: string; // Dynamic from backend
  orderDate: string;
  deliveryDate?: string;
  shippingAddress: string;
  orderNotes?: string;
  expanded: boolean;
  counterOffer?: {
    _id: string;
    status: string;
    amendedPrice: number;
    originalPrice: number;
    reason: string;
    createdAt: string;
    respondedAt?: string;
  };
}

const RecyclerOrders: React.FC = () => {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [paymentFilter, setPaymentFilter] = useState('all');
  const [showSuccessAlert, setShowSuccessAlert] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [orders, setOrders] = useState<Order[]>([]);
  const [orderStatuses, setOrderStatuses] = useState<any[]>([]);
  const [paymentStatuses, setPaymentStatuses] = useState<any[]>([]);

  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [counterOfferModal, setCounterOfferModal] = useState<{
    isOpen: boolean;
    order: any | null;
  }>({
    isOpen: false,
    order: null,
  });
  const [selectedOrders, setSelectedOrders] = useState<string[]>([]);
  const [bulkStatus, setBulkStatus] = useState('');
  const [isBulkUpdating, setIsBulkUpdating] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalOrders, setTotalOrders] = useState(0);

  useEffect(() => {
    fetchStatuses();
    fetchOrders();
  }, []);

  useEffect(() => {
    fetchOrders();
  }, [statusFilter, paymentFilter, currentPage]);

  const fetchStatuses = async () => {
    try {
      const [orderStatusRes, paymentStatusRes] = await Promise.all([
        recyclerAPI.orders.getOrderStatuses(),
        recyclerAPI.orders.getPaymentStatuses(),
      ]);

      if (orderStatusRes?.data) {
        setOrderStatuses(orderStatusRes.data);
      }

      if (paymentStatusRes?.data) {
        setPaymentStatuses(paymentStatusRes.data);
      }
    } catch (error: any) {
      console.error('Error fetching statuses:', error);
    }
  };

  const fetchOrders = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const params: any = {
        page: currentPage,
        limit: 10
      };
      if (statusFilter !== 'all') params.status = statusFilter;
      if (paymentFilter !== 'all') params.paymentStatus = paymentFilter;
      
      const response = await recyclerAPI.orders.getAll(params);
      
      if (response?.data) {
        const ordersData = Array.isArray(response.data) ? response.data : response.data.orders || [];
        
        // Transform backend data to match frontend interface
        const transformedOrders = ordersData.map((order: any) => ({
          id: order._id,
          orderNumber: order.orderNumber,
          customerName: order.customerName,
          customerEmail: order.customerEmail,
          customerPhone: order.customerPhone,
          devices: order.deviceDetails || [{
            name: order.deviceName || 'N/A',
            storage: order.storage || 'N/A',
            condition: order.deviceCondition || 'N/A',
            price: order.amount || 0
          }],
          totalAmount: order.amount || 0,
          status: order.status,
          paymentStatus: order.paymentStatus,
          orderDate: order.createdAt,
          deliveryDate: order.deliveryDate,
          shippingAddress: order.shippingAddress || `${order.address || ''}, ${order.city || ''}, ${order.postcode || ''}`.trim().replace(/^,\s*/, '').replace(/,\s*$/, '') || 'N/A',
          orderNotes: order.orderNotes || order.deviceNotes || '',
          expanded: false,
          counterOffer: order.counterOffer
        }));
        setOrders(transformedOrders);
        
        // Set pagination data
        const total = (response as any).pagination?.total || (response as any).total || transformedOrders.length;
        setTotalOrders(total);
        setTotalPages(Math.ceil(total / 10));
      }
    } catch (error: any) {
      console.error('Error fetching orders:', error);
      setError(error.message || 'Failed to load orders');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSelectAll = () => {
    if (selectedOrders.length === orders.length) {
      setSelectedOrders([]);
    } else {
      setSelectedOrders(orders.map(order => order.id));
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
      const response: any = await recyclerAPI.orders.bulkUpdate(selectedOrders, bulkStatus);
      if (response.success) {
        setSuccessMessage(`${response.modifiedCount} orders updated successfully`);
        setShowSuccessAlert(true);
        setTimeout(() => setShowSuccessAlert(false), 3000);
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

  const handleToggleExpand = (orderId: string) => {
    setOrders(orders.map(order => 
      order.id === orderId ? { ...order, expanded: !order.expanded } : order
    ));
  };

  const handleUpdateOrderStatus = async (orderId: string, newStatus: string) => {
    try {
      await recyclerAPI.orders.updateStatus(orderId, newStatus);
      
      setOrders(orders.map(order => 
        order.id === orderId ? { ...order, status: newStatus } : order
      ));
      const statusName = newStatus ? newStatus.charAt(0).toUpperCase() + newStatus.slice(1) : 'Unknown';
      setSuccessMessage(`Order status updated to ${statusName}`);
      setShowSuccessAlert(true);
      setTimeout(() => setShowSuccessAlert(false), 3000);
    } catch (error: any) {
      console.error('Error updating order status:', error);
      setSuccessMessage(`Failed to update order status: ${error.message}`);
      setShowSuccessAlert(true);
      setTimeout(() => setShowSuccessAlert(false), 3000);
    }
  };


  const handleDownloadInvoice = (order: Order) => {
    // Create invoice HTML
    const invoiceHTML = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <title>Invoice - ${order.orderNumber}</title>
        <style>
          body { font-family: Arial, sans-serif; padding: 40px; color: #333; }
          .header { text-align: center; margin-bottom: 40px; border-bottom: 3px solid #1b981b; padding-bottom: 20px; }
          .header h1 { color: #1b981b; margin: 0; font-size: 32px; }
          .header p { margin: 5px 0; color: #666; }
          .invoice-details { display: flex; justify-content: space-between; margin-bottom: 30px; }
          .section { margin-bottom: 20px; }
          .section-title { font-weight: bold; color: #1b981b; margin-bottom: 10px; font-size: 14px; text-transform: uppercase; }
          .info-row { margin: 5px 0; }
          .info-label { font-weight: 600; display: inline-block; width: 120px; }
          table { width: 100%; border-collapse: collapse; margin: 20px 0; }
          th { background: #1b981b; color: white; padding: 12px; text-align: left; }
          td { padding: 10px; border-bottom: 1px solid #ddd; }
          .total-row { font-weight: bold; font-size: 18px; background: #f0f0f0; }
          .footer { text-align: center; margin-top: 40px; padding-top: 20px; border-top: 2px solid #ddd; color: #666; font-size: 12px; }
          .status-badge { display: inline-block; padding: 5px 10px; border-radius: 5px; font-size: 12px; font-weight: bold; }
          .status-paid { background: #d4edda; color: #155724; }
          .status-pending { background: #fff3cd; color: #856404; }
          .status-completed { background: #d4edda; color: #155724; }
        </style>
      </head>
      <body>
        <div class="header">
          <h1>RECYCLE MY DEVICE</h1>
          <p>Device Recycling & Purchase</p>
          <p>www.recyclemydevice.co.uk | support@recyclemydevice.co.uk</p>
        </div>

        <div class="invoice-details">
          <div>
            <div class="section-title">Invoice Details</div>
            <div class="info-row"><span class="info-label">Invoice No:</span> ${order.orderNumber}</div>
            <div class="info-row"><span class="info-label">Date:</span> ${new Date(order.orderDate).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}</div>
            <div class="info-row"><span class="info-label">Status:</span> <span class="status-badge status-${order.status}">${order.status.toUpperCase()}</span></div>
            <div class="info-row"><span class="info-label">Payment:</span> <span class="status-badge status-${order.paymentStatus}">${order.paymentStatus.toUpperCase()}</span></div>
          </div>
          <div>
            <div class="section-title">Customer Information</div>
            <div class="info-row"><strong>${order.customerName}</strong></div>
            <div class="info-row">${order.customerEmail}</div>
            <div class="info-row">${order.customerPhone}</div>
            <div class="info-row" style="margin-top: 10px;">
              <strong>Shipping Address:</strong><br>
              ${order.shippingAddress}
            </div>
          </div>
        </div>

        <div class="section">
          <div class="section-title">Order Items</div>
          <table>
            <thead>
              <tr>
                <th>Device</th>
                <th>Condition</th>
                <th>Storage</th>
                <th style="text-align: right;">Amount</th>
              </tr>
            </thead>
            <tbody>
              ${order.devices.map(device => `
                <tr>
                  <td>${device.name}</td>
                  <td>${device.condition}</td>
                  <td>${device.storage}</td>
                  <td style="text-align: right;">£${device.price.toLocaleString()}</td>
                </tr>
              `).join('')}
              <tr class="total-row">
                <td colspan="3" style="text-align: right; padding-right: 20px;">Total Amount:</td>
                <td style="text-align: right;">£${(order.totalAmount || 0).toLocaleString()}</td>
              </tr>
            </tbody>
          </table>
        </div>

        ${order.orderNotes ? `
        <div class="section">
          <div class="section-title">Notes</div>
          <p style="background: #f9f9f9; padding: 15px; border-radius: 5px; border-left: 4px solid #1b981b;">${order.orderNotes}</p>
        </div>
        ` : ''}

        <div class="footer">
          <p><strong>Thank you for choosing Recycle My Device!</strong></p>
          <p>For any queries, please contact us at support@recyclemydevice.co.uk or call 0800 123 4567</p>
          <p style="margin-top: 10px; font-size: 11px;">This is a computer-generated invoice. No signature required.</p>
        </div>
      </body>
      </html>
    `;

    // Create a blob and download
    const blob = new Blob([invoiceHTML], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Invoice-${order.orderNumber}.html`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    // Show success message
    setSuccessMessage('Invoice downloaded successfully!');
    setShowSuccessAlert(true);
    setTimeout(() => setShowSuccessAlert(false), 3000);
  };

  const getStatusColor = (statusCode: string) => {
    const colors: Record<string, { button: string; active: string; icon: any }> = {
      pending: {
        button: 'bg-night-900 hover:bg-yellow-500/20 text-yellow-300 border border-yellow-500/25 hover:border-yellow-500/45',
        active: 'bg-gradient-to-r from-yellow-500/10 to-yellow-500/5 text-yellow-200 border border-yellow-500/35 cursor-not-allowed',
        icon: <Clock className="w-4 h-4" />
      },
      processing: {
        button: 'bg-night-900 hover:bg-blue-500/20 text-blue-300 border border-blue-400/25 hover:border-blue-400/45',
        active: 'bg-gradient-to-r from-blue-500/10 to-blue-500/5 text-blue-200 border border-blue-400/35 cursor-not-allowed',
        icon: <Truck className="w-4 h-4" />
      },
      completed: {
        button: 'bg-night-900 hover:bg-brand/20 text-brand border border-brand/25 hover:border-brand/45',
        active: 'bg-gradient-to-r from-brand/10 to-brand/5 text-brand border border-brand/35 cursor-not-allowed',
        icon: <CheckCircle2 className="w-4 h-4" />
      },
      cancelled: {
        button: 'bg-night-900 hover:bg-red-500/20 text-red-300 border border-red-500/25 hover:border-red-500/45',
        active: 'bg-gradient-to-r from-red-500/10 to-red-500/5 text-red-200 border border-red-500/35 cursor-not-allowed',
        icon: <XCircle className="w-4 h-4" />
      }
    };
    return colors[statusCode] || colors.pending;
  };


  const getCounterOfferBadge = (status: string) => {
    const styles: any = {
      pending: 'bg-gradient-to-r from-amber-500/10 to-amber-500/5 text-amber-200 border-amber-500/35',
      accepted: 'bg-gradient-to-r from-brand/10 to-brand/5 text-brand border-brand/35',
      declined: 'bg-gradient-to-r from-red-500/10 to-red-500/5 text-red-200 border-red-500/35',
      expired: 'bg-gradient-to-r from-white/[0.05] to-white/[0.02] text-night-200 border-white/[0.12]',
    };
    return styles[status] || styles.pending;
  };

  const getCounterOfferLabel = (status: string) => {
    const labels: any = {
      pending: '⏳ Awaiting Customer Response',
      accepted: '✓ Customer Accepted',
      declined: '✗ Customer Declined',
      expired: '⌛ Offer Expired',
    };
    return labels[status] || status;
  };

  const getStatusBadge = (status: string, order?: Order) => {
    if (!status) return null;
    
    // Special handling for counter_offer_pending - show the actual counter offer status
    if (status === 'counter_offer_pending' && order?.counterOffer) {
      const counterOfferStatus = order.counterOffer.status;
      const coStyles = {
        pending: 'bg-gradient-to-r from-amber-500/10 to-amber-500/5 text-amber-300 border-amber-500/25',
        accepted: 'bg-gradient-to-r from-brand/10 to-brand/5 text-brand border-brand/25',
        declined: 'bg-gradient-to-r from-red-500/10 to-red-500/5 text-red-300 border-red-500/25',
        expired: 'bg-gradient-to-r from-white/[0.05] to-white/[0.02] text-night-200 border-white/[0.08]'
      };
      const coLabels = {
        pending: 'Counter Offer Pending',
        accepted: 'Counter Offer Accepted',
        declined: 'Counter Offer Declined',
        expired: 'Counter Offer Expired'
      };
      return (
        <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold border ${coStyles[counterOfferStatus as keyof typeof coStyles] || coStyles.pending}`}>
          <Clock className="w-3 h-3" />
          {coLabels[counterOfferStatus as keyof typeof coLabels] || 'Counter Offer'}
        </span>
      );
    }
    
    const styles = {
      pending: 'bg-gradient-to-r from-yellow-500/10 to-yellow-500/5 text-yellow-300 border-yellow-500/25',
      processing: 'bg-gradient-to-r from-blue-500/10 to-blue-500/5 text-blue-300 border-blue-400/25',
      completed: 'bg-gradient-to-r from-brand/10 to-brand/5 text-brand border-brand/25',
      cancelled: 'bg-gradient-to-r from-red-500/10 to-red-500/5 text-red-300 border-red-500/25',
      counter_offer_pending: 'bg-gradient-to-r from-amber-500/10 to-amber-500/5 text-amber-300 border-amber-500/25'
    };
    
    const icons = {
      pending: <Clock className="w-3 h-3" />,
      processing: <Truck className="w-3 h-3" />,
      completed: <CheckCircle2 className="w-3 h-3" />,
      cancelled: <XCircle className="w-3 h-3" />,
      counter_offer_pending: <Clock className="w-3 h-3" />
    };

    const labels = {
      pending: 'Pending',
      processing: 'Processing',
      completed: 'Completed',
      cancelled: 'Cancelled',
      counter_offer_pending: 'Counter Offer Pending'
    };

    return (
      <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold border ${styles[status as keyof typeof styles] || 'bg-white/[0.05] text-night-200 border-white/[0.08]'}`}>
        {icons[status as keyof typeof icons] || <Package className="w-3 h-3" />}
        {labels[status as keyof typeof labels] || status.charAt(0).toUpperCase() + status.slice(1)}
      </span>
    );
  };

  const getPaymentBadge = (paymentStatus: string) => {
    if (!paymentStatus) return null;
    
    const styles = {
      paid: 'bg-gradient-to-r from-brand/10 to-brand/5 text-brand border-brand/25',
      pending: 'bg-gradient-to-r from-orange-500/10 to-orange-500/5 text-orange-300 border-orange-500/25',
      failed: 'bg-gradient-to-r from-red-500/10 to-red-500/5 text-red-300 border-red-500/25'
    };

    const icons = {
      paid: <CheckCircle2 className="w-3 h-3" />,
      pending: <AlertCircle className="w-3 h-3" />,
      failed: <XCircle className="w-3 h-3" />
    };

    return (
      <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold border ${styles[paymentStatus as keyof typeof styles] || 'bg-white/[0.05] text-night-200 border-white/[0.08]'}`}>
        {icons[paymentStatus as keyof typeof icons] || <CreditCard className="w-3 h-3" />}
        {paymentStatus.charAt(0).toUpperCase() + paymentStatus.slice(1)}
      </span>
    );
  };

  const filteredOrders = orders.filter(order => {
    const matchesSearch = 
      order.orderNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      order.customerName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      order.customerEmail.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesStatus = statusFilter === 'all' || order.status === statusFilter;
    const matchesPayment = paymentFilter === 'all' || order.paymentStatus === paymentFilter;
    
    return matchesSearch && matchesStatus && matchesPayment;
  });

  const stats = {
    total: orders.length,
    pending: orders.filter(o => o.status === 'pending').length,
    processing: orders.filter(o => o.status === 'processing').length,
    completed: orders.filter(o => o.status === 'completed').length,
    totalRevenue: orders.filter(o => o.status === 'completed').reduce((sum, o) => sum + o.totalAmount, 0)
  };

  return (
    <div className="min-h-screen bg-night-950 flex">
      <RecyclerSidebar />
      <div className="flex-1 flex flex-col">
        {/* Header */}
        <header className="sticky top-0 z-30 border-b border-white/[0.06] bg-night-950/75 backdrop-blur-xl">
          <div className="px-8 py-6">
            <div className="flex items-center justify-between">
              <div>
                <div className="flex items-center gap-4 mb-3">
                  <div className="relative">
                    <div className="w-14 h-14 bg-brand/10 ring-1 ring-inset ring-brand/20 rounded-2xl flex items-center justify-center shadow-lg transform hover:scale-105 transition-transform">
                      <ShoppingBag className="w-7 h-7 text-brand" />
                    </div>
                    <div className="absolute -bottom-1 -right-1 w-5 h-5 bg-brand/15 rounded-full border border-night-900"></div>
                  </div>
                  <div>
                    <h1 className="text-3xl font-bold bg-gradient-to-r from-white to-brand bg-clip-text text-transparent">Orders</h1>
                    <p className="text-sm text-night-300 mt-1 flex items-center gap-2">
                      <span className="w-2 h-2 bg-brand rounded-full animate-pulse"></span>
                      Manage all your device purchase orders
                    </p>
                  </div>
                </div>
              </div>
              <button
                onClick={handleLogout}
                className="border border-white/10 bg-white/[0.03] text-night-200 hover:border-red-500/40 hover:bg-red-500/10 hover:text-red-300 flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-medium transition-all duration-200"
              >
                <LogOut className="w-4 h-4" />
                <span className="font-semibold text-sm">Logout</span>
              </button>
            </div>
          </div>
        </header>

        {/* Main Content */}
        <main className="flex-1 overflow-y-auto p-8">
          <div className="max-w-7xl mx-auto">
            {/* Loading State */}
            {isLoading && (
              <div className="flex items-center justify-center py-20">
                <div className="flex flex-col items-center gap-4">
                  <div className="w-16 h-16 border-4 border-brand border-t-transparent rounded-full animate-spin"></div>
                  <p className="text-night-300 font-semibold">Loading orders...</p>
                </div>
              </div>
            )}

            {/* Error State */}
            {error && (
              <div className="bg-gradient-to-r from-red-500/10 to-red-500/5 border border-red-500/25 rounded-2xl p-6">
                <div className="flex items-center gap-3">
                  <AlertCircle className="w-6 h-6 text-red-400" />
                  <div>
                    <h3 className="font-bold text-red-200">Error Loading Orders</h3>
                    <p className="text-sm text-red-300 mt-1">{error}</p>
                  </div>
                </div>
                <button
                  onClick={fetchOrders}
                  className="mt-4 px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg font-semibold text-sm transition-colors"
                >
                  Try Again
                </button>
              </div>
            )}

            {/* Success Alert */}
            {!isLoading && !error && showSuccessAlert && (
              <div className="fixed top-24 right-8 z-50 animate-in slide-in-from-right-5 duration-300">
                <div className="bg-gradient-to-r from-brand to-brand-400 text-night-950 px-6 py-4 rounded-2xl shadow-2xl border border-night-950 flex items-center gap-3">
                  <CheckCircle2 className="w-5 h-5" />
                  <p className="font-bold">{successMessage}</p>
                </div>
              </div>
            )}
            {/* Stats Cards */}
            {!isLoading && !error && (
            <div className="grid grid-cols-1 md:grid-cols-5 gap-4 mb-6">
              <div className="relative overflow-hidden bg-gradient-to-br from-white/[0.05] to-white/[0.02] rounded-2xl shadow-lg border border-white/[0.08] p-5">
                <div className="absolute top-0 right-0 w-20 h-20 bg-gradient-to-br from-blue-400/20 to-transparent rounded-full -mr-10 -mt-10 blur-2xl"></div>
                <div className="relative z-10">
                  <div className="flex items-center justify-between mb-2">
                    <div className="w-10 h-10 bg-brand/10 ring-1 ring-inset ring-brand/20 rounded-xl flex items-center justify-center shadow-md">
                      <ShoppingBag className="w-5 h-5 text-brand" />
                    </div>
                  </div>
                  <p className="text-xs font-semibold text-night-400 uppercase tracking-wide mb-1">Total Orders</p>
                  <p className="text-2xl font-bold bg-gradient-to-r from-white to-brand bg-clip-text text-transparent">{stats.total}</p>
                </div>
              </div>

              <div className="relative overflow-hidden bg-gradient-to-br from-white/[0.05] to-white/[0.02] rounded-2xl shadow-lg border border-white/[0.08] p-5">
                <div className="absolute top-0 right-0 w-20 h-20 bg-gradient-to-br from-yellow-400/20 to-transparent rounded-full -mr-10 -mt-10 blur-2xl"></div>
                <div className="relative z-10">
                  <div className="flex items-center justify-between mb-2">
                    <div className="w-10 h-10 bg-yellow-500/15 ring-1 ring-inset ring-yellow-500/25 rounded-xl flex items-center justify-center shadow-md">
                      <Clock className="w-5 h-5 text-yellow-300" />
                    </div>
                  </div>
                  <p className="text-xs font-semibold text-night-400 uppercase tracking-wide mb-1">Pending</p>
                  <p className="text-2xl font-bold bg-gradient-to-r from-white to-brand bg-clip-text text-transparent">{stats.pending}</p>
                </div>
              </div>

              <div className="relative overflow-hidden bg-gradient-to-br from-white/[0.05] to-white/[0.02] rounded-2xl shadow-lg border border-white/[0.08] p-5">
                <div className="absolute top-0 right-0 w-20 h-20 bg-gradient-to-br from-blue-400/20 to-transparent rounded-full -mr-10 -mt-10 blur-2xl"></div>
                <div className="relative z-10">
                  <div className="flex items-center justify-between mb-2">
                    <div className="w-10 h-10 bg-brand/10 ring-1 ring-inset ring-brand/20 rounded-xl flex items-center justify-center shadow-md">
                      <Truck className="w-5 h-5 text-brand" />
                    </div>
                  </div>
                  <p className="text-xs font-semibold text-night-400 uppercase tracking-wide mb-1">Processing</p>
                  <p className="text-2xl font-bold bg-gradient-to-r from-white to-brand bg-clip-text text-transparent">{stats.processing}</p>
                </div>
              </div>

              <div className="relative overflow-hidden bg-gradient-to-br from-white/[0.05] to-white/[0.02] rounded-2xl shadow-lg border border-white/[0.08] p-5">
                <div className="absolute top-0 right-0 w-20 h-20 bg-gradient-to-br from-brand/20 to-transparent rounded-full -mr-10 -mt-10 blur-2xl"></div>
                <div className="relative z-10">
                  <div className="flex items-center justify-between mb-2">
                    <div className="w-10 h-10 bg-brand/10 ring-1 ring-inset ring-brand/20 rounded-xl flex items-center justify-center shadow-md">
                      <CheckCircle2 className="w-5 h-5 text-brand" />
                    </div>
                  </div>
                  <p className="text-xs font-semibold text-night-400 uppercase tracking-wide mb-1">Completed</p>
                  <p className="text-2xl font-bold bg-gradient-to-r from-white to-brand bg-clip-text text-transparent">{stats.completed}</p>
                </div>
              </div>

              <div className="relative overflow-hidden bg-gradient-to-br from-brand/5 to-brand/5 rounded-2xl shadow-lg border border-brand/30 p-5">
                <div className="absolute top-0 right-0 w-20 h-20 bg-gradient-to-br from-brand/30 to-transparent rounded-full -mr-10 -mt-10 blur-2xl"></div>
                <div className="relative z-10">
                  <div className="flex items-center justify-between mb-2">
                    <div className="w-10 h-10 bg-brand/10 ring-1 ring-inset ring-brand/20 rounded-xl flex items-center justify-center shadow-md">
                      <TrendingUp className="w-5 h-5 text-brand" />
                    </div>
                  </div>
                  <p className="text-xs font-semibold text-night-400 uppercase tracking-wide mb-1">Total Revenue</p>
                  <p className="text-2xl font-bold bg-gradient-to-r from-white to-brand bg-clip-text text-transparent">£{stats.totalRevenue.toLocaleString()}</p>
                </div>
              </div>
            </div>
            )}

            {/* Bulk Actions Toolbar */}
            {!isLoading && !error && selectedOrders.length > 0 && (
              <div className="bg-gradient-to-r from-blue-500/10 to-blue-500/5 border border-blue-400/35 rounded-3xl p-5 mb-6 shadow-lg">
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                  <div className="flex items-center space-x-3">
                    <div className="w-12 h-12 bg-brand/10 ring-1 ring-inset ring-brand/20 rounded-2xl flex items-center justify-center shadow-lg">
                      <span className="text-white font-bold text-lg">{selectedOrders.length}</span>
                    </div>
                    <div>
                      <p className="text-base font-bold text-white">{selectedOrders.length} {selectedOrders.length === 1 ? 'order' : 'orders'} selected</p>
                      <p className="text-xs text-night-300">Choose a status to update all selected orders</p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-3 w-full sm:w-auto">
                    <select
                      value={bulkStatus}
                      onChange={(e) => setBulkStatus(e.target.value)}
                      className="px-4 py-3 border border-white/[0.08] rounded-xl focus:outline-none focus:ring-2 focus:ring-brand/40 focus:border-transparent bg-night-900 text-sm font-semibold shadow-md"
                    >
                      <option value="">Select Status</option>
                      {orderStatuses.map((status) => (
                        <option key={status._id} value={status.name}>
                          {status.label || status.name}
                        </option>
                      ))}
                    </select>
                    <button
                      onClick={handleBulkUpdate}
                      disabled={!bulkStatus || isBulkUpdating}
                      className="px-6 py-3 bg-gradient-to-r from-brand to-brand-400 hover:from-brand hover:to-brand-400 text-night-950 rounded-xl font-bold disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-lg hover:shadow-xl text-sm whitespace-nowrap"
                    >
                      {isBulkUpdating ? 'Updating...' : 'Update Status'}
                    </button>
                    <button
                      onClick={() => setSelectedOrders([])}
                      className="px-4 py-3 bg-white/[0.08] hover:bg-white/[0.14] text-night-200 rounded-xl font-bold transition-all shadow-md text-sm"
                    >
                      Clear
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Search and Filters */}
            {!isLoading && !error && (
            <div className="bg-gradient-to-r from-white/[0.05] to-white/[0.02] rounded-3xl shadow-lg border border-white/[0.08] p-6 mb-6">
              <div className="flex flex-col lg:flex-row gap-4">
                <div className="relative flex-1">
                  <div className="absolute left-4 top-1/2 -translate-y-1/2 w-10 h-10 bg-gradient-to-br from-brand/10 to-brand/10 rounded-xl flex items-center justify-center">
                    <Search className="w-5 h-5 text-brand" />
                  </div>
                  <input
                    type="text"
                    placeholder="Search by order number, customer name, or email..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-16 pr-4 py-4 bg-night-900 border border-white/[0.08] rounded-2xl focus:outline-none focus:ring-2 focus:ring-brand/40 focus:border-brand/60 transition-all text-sm font-medium shadow-sm hover:shadow-md"
                  />
                </div>
                <div className="relative w-full lg:w-48">
                  <div className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 bg-gradient-to-br from-blue-500/10 to-indigo-500/5 rounded-xl flex items-center justify-center">
                    <Filter className="w-4 h-4 text-blue-400" />
                  </div>
                  <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    className="w-full pl-16 pr-10 py-4 bg-night-900 border border-white/[0.08] rounded-2xl focus:outline-none focus:ring-2 focus:ring-brand/40 focus:border-brand/60 transition-all text-sm font-semibold appearance-none cursor-pointer shadow-sm hover:shadow-md"
                  >
                    <option value="all">All Status</option>
                    {orderStatuses.map((status) => (
                      <option key={status._id} value={status.name}>
                        {status.label || status.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="relative w-full lg:w-48">
                  <div className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 bg-gradient-to-br from-purple-500/10 to-purple-500/5 rounded-xl flex items-center justify-center">
                    <CreditCard className="w-4 h-4 text-purple-400" />
                  </div>
                  <select
                    value={paymentFilter}
                    onChange={(e) => setPaymentFilter(e.target.value)}
                    className="w-full pl-16 pr-10 py-4 bg-night-900 border border-white/[0.08] rounded-2xl focus:outline-none focus:ring-2 focus:ring-brand/40 focus:border-brand/60 transition-all text-sm font-semibold appearance-none cursor-pointer shadow-sm hover:shadow-md"
                  >
                    <option value="all">All Payments</option>
                    {paymentStatuses.map((status) => (
                      <option key={status._id} value={status.name}>
                        {status.label || status.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
            )}

            {/* Select All Checkbox */}
            {!isLoading && !error && filteredOrders.length > 0 && (
              <div className="bg-night-900 rounded-2xl border border-white/[0.08] p-4 mb-4 shadow-sm">
                <label className="flex items-center gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={selectedOrders.length === filteredOrders.length && filteredOrders.length > 0}
                    onChange={handleSelectAll}
                    className="w-5 h-5 text-blue-400 border border-white/[0.12] rounded-lg focus:ring-brand/40 cursor-pointer"
                  />
                  <span className="text-sm font-bold text-night-200">
                    Select All Orders ({filteredOrders.length})
                  </span>
                  {selectedOrders.length > 0 && (
                    <span className="ml-auto text-sm font-semibold text-blue-400">
                      {selectedOrders.length} selected
                    </span>
                  )}
                </label>
              </div>
            )}

            {/* Orders List */}
            {!isLoading && !error && (
            <div className="space-y-5">
              {filteredOrders.length === 0 ? (
                <div className="bg-night-900 rounded-3xl shadow-lg border border-white/[0.08] p-12 text-center">
                  <div className="w-20 h-20 bg-white/[0.05] rounded-full flex items-center justify-center mx-auto mb-4">
                    <ShoppingBag className="w-10 h-10 text-night-500" />
                  </div>
                  <h3 className="text-xl font-bold text-night-50 mb-2">No Orders Found</h3>
                  <p className="text-night-400">Try adjusting your search or filter criteria.</p>
                </div>
              ) : (
                filteredOrders.map((order) => (
                  <div
                    key={order.id}
                    className="group relative overflow-hidden bg-gradient-to-br from-white/[0.05] to-white/[0.02] rounded-3xl border border-white/[0.08] transition-all duration-300 hover:shadow-2xl hover:border-white/20"
                  >
                    {/* Order Header */}
                    <div className="relative z-10 p-6">
                      <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
                        <div className="flex items-start gap-4 flex-1">
                          {/* Checkbox */}
                          <div className="mt-1">
                            <input
                              type="checkbox"
                              checked={selectedOrders.includes(order.id)}
                              onChange={() => handleSelectOrder(order.id)}
                              className="w-5 h-5 text-blue-400 border border-white/[0.12] rounded-lg focus:ring-brand/40 cursor-pointer"
                            />
                          </div>
                          
                          <div className="flex-1">
                            <div className="flex items-center gap-3 mb-3">
                              <div className="w-12 h-12 bg-brand/10 ring-1 ring-inset ring-brand/20 rounded-xl flex items-center justify-center shadow-lg">
                                <ShoppingBag className="w-6 h-6 text-brand" />
                              </div>
                              <div>
                                <h3 className="text-lg font-bold text-night-50">{order.orderNumber}</h3>
                                <p className="text-sm text-night-400 flex items-center gap-2">
                                  <Calendar className="w-3 h-3" />
                                  {new Date(order.orderDate).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}
                                </p>
                              </div>
                            </div>
                          
                          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <div className="flex items-start gap-2">
                              <User className="w-4 h-4 text-night-500 mt-0.5" />
                              <div>
                                <p className="text-xs text-night-400 font-semibold">Customer</p>
                                <p className="text-sm font-bold text-night-50">{order.customerName}</p>
                                <p className="text-xs text-night-400">{order.customerEmail}</p>
                              </div>
                            </div>
                            
                            <div className="flex items-start gap-2">
                              <Package className="w-4 h-4 text-night-500 mt-0.5" />
                              <div>
                                <p className="text-xs text-night-400 font-semibold">Devices</p>
                                <p className="text-sm font-bold text-night-50">{order.devices.length} Device{order.devices.length > 1 ? 's' : ''}</p>
                              </div>
                            </div>
                            
                            <div className="flex items-start gap-2">
                              <CreditCard className="w-4 h-4 text-night-500 mt-0.5" />
                              <div>
                                <p className="text-xs text-night-400 font-semibold">Total Amount</p>
                                <p className="text-lg font-bold bg-gradient-to-r from-white to-brand bg-clip-text text-transparent">
                                  £{(order.totalAmount || 0).toLocaleString()}
                                </p>
                              </div>
                            </div>
                          </div>
                          </div>
                        </div>
                        
                        <div className="flex flex-col items-end gap-3">
                          <div className="flex items-center gap-2">
                            {getStatusBadge(order.status, order)}
                            {getPaymentBadge(order.paymentStatus)}
                          </div>
                          <button
                            onClick={() => handleToggleExpand(order.id)}
                            className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-brand/10 to-brand/10 hover:from-brand/20 hover:to-brand/20 text-brand rounded-xl font-bold transition-all text-sm border border-brand/30 shadow-md hover:shadow-lg transform hover:-translate-y-0.5"
                          >
                            <Eye className="w-4 h-4" />
                            <span>{order.expanded ? 'Hide' : 'View'} Details</span>
                            {order.expanded ? (
                              <ChevronUp className="w-4 h-4" />
                            ) : (
                              <ChevronDown className="w-4 h-4" />
                            )}
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* Order Details (Expanded) */}
                    {order.expanded && (
                      <div className="relative z-10 px-6 pb-6 border-t border-white/[0.08] pt-6 bg-gradient-to-b from-white/[0.05] to-white/[0.02] animate-in slide-in-from-top-2 duration-300">
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                          {/* Devices List */}
                          <div className="bg-night-900/60 backdrop-blur-sm rounded-2xl p-5 border border-white/[0.05] shadow-md">
                            <h4 className="text-sm font-bold text-night-200 mb-4 uppercase tracking-wide flex items-center gap-2">
                              <div className="w-2 h-2 bg-brand rounded-full"></div>
                              Devices Ordered
                            </h4>
                            <div className="space-y-3">
                              {order.devices.map((device, index) => (
                                <div key={index} className="flex items-center justify-between p-4 bg-gradient-to-r from-white/[0.05] to-white/[0.02] rounded-xl border border-white/[0.08]">
                                  <div className="flex-1">
                                    <p className="font-bold text-night-50">{device.name}</p>
                                    <p className="text-xs text-night-400 mt-1">
                                      {device.storage} • {device.condition}
                                    </p>
                                  </div>
                                  <p className="text-lg font-bold text-brand">£{device.price.toLocaleString()}</p>
                                </div>
                              ))}
                            </div>
                          </div>

                          {/* Shipping & Contact Info */}
                          <div className="space-y-4">
                            <div className="bg-night-900/60 backdrop-blur-sm rounded-2xl p-5 border border-white/[0.05] shadow-md">
                              <h4 className="text-sm font-bold text-night-200 mb-3 uppercase tracking-wide flex items-center gap-2">
                                <div className="w-2 h-2 bg-brand rounded-full"></div>
                                Contact Information
                              </h4>
                              <div className="space-y-2">
                                <div className="flex items-center gap-2 text-sm">
                                  <User className="w-4 h-4 text-night-500" />
                                  <span className="text-night-200">{order.customerName}</span>
                                </div>
                                <div className="flex items-center gap-2 text-sm">
                                  <span className="text-night-500">@</span>
                                  <span className="text-night-200">{order.customerEmail}</span>
                                </div>
                                <div className="flex items-center gap-2 text-sm">
                                  <Phone className="w-4 h-4 text-night-500" />
                                  <span className="text-night-200">{order.customerPhone}</span>
                                </div>
                              </div>
                            </div>

                            <div className="bg-night-900/60 backdrop-blur-sm rounded-2xl p-5 border border-white/[0.05] shadow-md">
                              <h4 className="text-sm font-bold text-night-200 mb-3 uppercase tracking-wide flex items-center gap-2">
                                <div className="w-2 h-2 bg-brand rounded-full"></div>
                                Shipping Address
                              </h4>
                              <p className="text-sm text-night-200 leading-relaxed">{order.shippingAddress}</p>
                              {order.deliveryDate && (
                                <div className="mt-3 pt-3 border-t border-white/[0.08]">
                                  <p className="text-xs text-night-400">Delivered on</p>
                                  <p className="text-sm font-bold text-brand">
                                    {new Date(order.deliveryDate).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}
                                  </p>
                                </div>
                              )}
                            </div>

                            {/* Order Notes */}
                            {order.orderNotes && (
                              <div className="bg-gradient-to-br from-amber-500/10 to-orange-500/5 rounded-2xl p-5 border border-amber-500/25 shadow-md">
                                <h4 className="text-sm font-bold text-night-50 mb-3 uppercase tracking-wide flex items-center gap-2">
                                  <div className="w-2 h-2 bg-amber-500 rounded-full"></div>
                                  Order Notes
                                </h4>
                                <p className="text-sm text-night-200 leading-relaxed italic">"{order.orderNotes}"</p>
                              </div>
                            )}

                            {/* Counter Offer Status */}
                            {order.counterOffer?.status && order.counterOffer.status !== 'none' && (
                              <div className={`rounded-2xl p-5 border shadow-lg ${getCounterOfferBadge(order.counterOffer.status)}`}>
                                <h4 className="text-sm font-bold mb-3 uppercase tracking-wide flex items-center gap-2">
                                  <span className="text-xl font-bold">£</span>
                                  Counter Offer Status
                                </h4>
                                <div className="space-y-3">
                                  <div className="flex items-center justify-between">
                                    <span className="text-sm font-semibold">Status:</span>
                                    <span className="text-lg font-bold">{getCounterOfferLabel(order.counterOffer.status)}</span>
                                  </div>
                                  <div className="flex items-center justify-between">
                                    <span className="text-sm font-semibold">Original Price:</span>
                                    <span className="text-sm font-bold">£{order.counterOffer.originalPrice.toFixed(2)}</span>
                                  </div>
                                  <div className="flex items-center justify-between">
                                    <span className="text-sm font-semibold">Counter Offer Price:</span>
                                    <span className="text-lg font-bold">£{order.counterOffer.amendedPrice.toFixed(2)}</span>
                                  </div>
                                  <div className="pt-2 border-t border-current/20">
                                    <p className="text-xs opacity-80">
                                      Created: {new Date(order.counterOffer.createdAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}
                                    </p>
                                    {order.counterOffer.respondedAt && (
                                      <p className="text-xs opacity-80">
                                        Response: {new Date(order.counterOffer.respondedAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}
                                      </p>
                                    )}
                                  </div>
                                </div>
                              </div>
                            )}

                            <div className="space-y-3">
                              <button 
                                onClick={() => setCounterOfferModal({
                                  isOpen: true,
                                  order: {
                                    id: order.id,
                                    orderNumber: order.orderNumber,
                                    customerName: order.customerName,
                                    deviceName: order.devices[0]?.name,
                                    amount: order.totalAmount,
                                  }
                                })}
                                disabled={order.status === 'counter_offer_pending' || order.status === 'completed' || order.status === 'cancelled'}
                                className="w-full flex items-center justify-center gap-2 px-5 py-3 bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white rounded-xl font-bold transition-all shadow-md hover:shadow-lg transform hover:-translate-y-0.5 disabled:opacity-50 disabled:cursor-not-allowed"
                              >
                                <span className="text-lg font-bold">£</span>
                                Counter Offer
                              </button>
                              <button 
                                onClick={() => handleDownloadInvoice(order)}
                                className="w-full flex items-center justify-center gap-2 px-5 py-3 bg-gradient-to-r from-night-700 to-night-800 hover:from-night-800 hover:to-night-800 text-white rounded-xl font-bold transition-all shadow-md hover:shadow-lg transform hover:-translate-y-0.5"
                              >
                                <Download className="w-4 h-4" />
                                Download Invoice
                              </button>
                            </div>
                          </div>
                        </div>

                        {/* Order Status Management */}
                        <div className="mt-6">
                          <div className="bg-gradient-to-br from-blue-500/10 to-indigo-500/5 rounded-2xl p-6 border border-blue-400/25 shadow-lg">
                            <h4 className="text-sm font-bold text-night-50 mb-4 uppercase tracking-wide flex items-center gap-2">
                              <Truck className="w-5 h-5 text-blue-400" />
                              Manage Order Status
                            </h4>
                            <div className="space-y-2">
                              {orderStatuses.map((status) => {
                                const colorConfig = getStatusColor(status.name);
                                const isActive = order.status === status.name;
                                return (
                                  <button
                                    key={status._id}
                                    onClick={() => handleUpdateOrderStatus(order.id, status.name)}
                                    disabled={isActive}
                                    className={`w-full flex items-center justify-between px-4 py-3 rounded-xl font-bold text-sm transition-all hover:shadow-md transform hover:-translate-y-0.5 ${
                                      isActive ? colorConfig.active : colorConfig.button
                                    }`}
                                  >
                                    <span className="flex items-center gap-2">
                                      {colorConfig.icon}
                                      {status.label || status.name}
                                    </span>
                                    {isActive && <span className="flex items-center gap-1 text-xs"><Check className="w-3 h-3" /> Current</span>}
                                  </button>
                                );
                              })}
                            </div>
                            <div className="mt-4 p-3 bg-night-900/60 rounded-xl border border-blue-400/25">
                              <p className="text-xs text-night-300 leading-relaxed">
                                <strong>Note:</strong> Payment status is automatically set to "Paid" when order is "Completed", otherwise it's "Pending".
                              </p>
                            </div>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
            )}

            {/* Pagination Controls */}
            {!isLoading && !error && filteredOrders.length > 0 && totalPages > 1 && (
              <div className="bg-night-900 rounded-3xl border border-white/[0.08] p-6 shadow-lg mt-6">
                <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                  <div className="text-sm text-night-300 font-medium">
                    Showing <span className="font-bold text-white">{((currentPage - 1) * 10) + 1}</span> to{' '}
                    <span className="font-bold text-white">{Math.min(currentPage * 10, totalOrders)}</span> of{' '}
                    <span className="font-bold text-white">{totalOrders}</span> orders
                  </div>
                  
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setCurrentPage(1)}
                      disabled={currentPage === 1}
                      className="px-4 py-2 border border-white/[0.08] rounded-xl font-bold text-sm hover:bg-white/[0.04] disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                    >
                      First
                    </button>
                    <button
                      onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                      disabled={currentPage === 1}
                      className="px-4 py-2 border border-white/[0.08] rounded-xl font-bold text-sm hover:bg-white/[0.04] disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                    >
                      Previous
                    </button>
                    
                    <div className="flex items-center gap-1">
                      {[...Array(Math.min(5, totalPages))].map((_, idx) => {
                        let pageNum;
                        if (totalPages <= 5) {
                          pageNum = idx + 1;
                        } else if (currentPage <= 3) {
                          pageNum = idx + 1;
                        } else if (currentPage >= totalPages - 2) {
                          pageNum = totalPages - 4 + idx;
                        } else {
                          pageNum = currentPage - 2 + idx;
                        }
                        
                        return (
                          <button
                            key={pageNum}
                            onClick={() => setCurrentPage(pageNum)}
                            className={`w-10 h-10 rounded-xl font-bold text-sm transition-all ${
                              currentPage === pageNum
                                ? 'bg-gradient-to-r from-brand to-brand-400 text-night-950 shadow-lg'
                                : 'border border-white/[0.08] hover:bg-white/[0.04]'
                            }`}
                          >
                            {pageNum}
                          </button>
                        );
                      })}
                    </div>
                    
                    <button
                      onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                      disabled={currentPage === totalPages}
                      className="px-4 py-2 border border-white/[0.08] rounded-xl font-bold text-sm hover:bg-white/[0.04] disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                    >
                      Next
                    </button>
                    <button
                      onClick={() => setCurrentPage(totalPages)}
                      disabled={currentPage === totalPages}
                      className="px-4 py-2 border border-white/[0.08] rounded-xl font-bold text-sm hover:bg-white/[0.04] disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                    >
                      Last
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </main>
      </div>

      {/* Counter Offer Modal */}
      {counterOfferModal.order && (
        <CounterOfferModal
          isOpen={counterOfferModal.isOpen}
          onClose={() => setCounterOfferModal({ isOpen: false, order: null })}
          order={counterOfferModal.order}
          onSuccess={() => {
            fetchOrders();
            setCounterOfferModal({ isOpen: false, order: null });
          }}
        />
      )}
    </div>
  );
};

export default RecyclerOrders;
