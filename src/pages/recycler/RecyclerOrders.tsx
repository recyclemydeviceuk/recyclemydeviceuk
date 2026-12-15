import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import RecyclerSidebar from '../../components/RecyclerSidebar';
import Pagination from '../../components/Pagination';
import StatusText from '../../components/StatusText';
import PanelStats from '../../components/PanelStats';
import PanelHeader from '../../components/PanelHeader';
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

  /** A waiting order shows where its counter offer stands. */
  const statusOf = (order: Order) =>
    order.status === 'counter_offer_pending' && order.counterOffer
      ? { status: order.counterOffer.status as string, label: `Counter offer ${order.counterOffer.status}` }
      : { status: order.status as string, label: orderStatuses.find((s) => s.name === order.status)?.label as string | undefined };

  const formatDate = (date: string) =>
    new Date(date).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });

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
      <div className="flex min-w-0 flex-1 flex-col">
        <PanelHeader title="Orders" onLogout={handleLogout} />

        {/* Main Content */}
        <main className="flex-1 px-4 py-6 md:p-8">
          <div className="max-w-5xl">
            {isLoading && <p className="py-16 text-center text-night-400">Loading orders…</p>}

            {error && (
              <div role="alert" className="py-16 text-center">
                <p className="text-red-300">{error}</p>
                <button type="button" onClick={fetchOrders} className="btn-outline mt-5">Try again</button>
              </div>
            )}

            {showSuccessAlert && (
              <p role="status" className="fixed bottom-8 right-8 z-50 rounded-xl bg-brand px-5 py-3 text-sm font-semibold text-night-950">
                {successMessage}
              </p>
            )}

            {!isLoading && !error && (
              <>
                <PanelStats
                  items={[
                    { label: 'Pending', value: stats.pending },
                    { label: 'Completed', value: stats.completed },
                    { label: 'Revenue', value: `£${stats.totalRevenue.toLocaleString()}` },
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
                      <option key={status._id} value={status.name}>{status.label || status.name}</option>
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
                      <option key={status._id} value={status.name}>{status.label || status.name}</option>
                    ))}
                  </select>
                </div>

                {filteredOrders.length === 0 ? (
                  <p className="py-16 text-center text-night-400">No orders found.</p>
                ) : (
                  <>
                    {/* Select all, and the bulk update once something is selected */}
                    <div className="mt-5 flex min-h-10 flex-wrap items-center gap-3 text-sm text-night-400">
                      <label className="mr-auto flex cursor-pointer items-center gap-4">
                        <input
                          type="checkbox"
                          checked={selectedOrders.length === filteredOrders.length}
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
                              <option key={status._id} value={status.name}>{status.label || status.name}</option>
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
                      {filteredOrders.map((order) => (
                        <li key={order.id} className="py-5">
                          <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 sm:flex-nowrap">
                            <input
                              type="checkbox"
                              checked={selectedOrders.includes(order.id)}
                              onChange={() => handleSelectOrder(order.id)}
                              aria-label={`Select order ${order.orderNumber}`}
                              className="h-4 w-4 flex-shrink-0 cursor-pointer accent-brand"
                            />
                            <div className="min-w-[80%] flex-1 sm:min-w-0">
                              <p className="truncate font-medium text-white">
                                {order.devices[0]?.name}
                                {order.devices.length > 1 && ` + ${order.devices.length - 1} more`}
                              </p>
                              <p className="mt-0.5 truncate text-sm text-night-400">
                                {order.orderNumber}, {order.customerName}
                              </p>
                            </div>
                            <StatusText {...statusOf(order)} />
                            <p className="font-semibold text-white sm:w-20 sm:text-right">£{(order.totalAmount || 0).toLocaleString()}</p>
                            <button
                              type="button"
                              onClick={() => handleToggleExpand(order.id)}
                              aria-expanded={Boolean(order.expanded)}
                              className="text-sm sm:w-12 sm:text-right text-brand hover:text-brand-200"
                            >
                              {order.expanded ? 'Close' : 'View'}
                            </button>
                          </div>

                          {order.expanded && (
                            <div className="mt-5 rounded-2xl border border-white/[0.08] p-4 text-sm sm:p-6">
                              <div className="grid gap-8 md:grid-cols-2">
                                <div className="space-y-1 text-night-300">
                                  <p className="text-white">{order.customerName}</p>
                                  <p>{order.customerEmail}</p>
                                  <p>{order.customerPhone}</p>
                                  <p>{order.shippingAddress}</p>
                                  {order.orderNotes && <p className="pt-2 text-night-200">Note: {order.orderNotes}</p>}
                                </div>
                                <div className="space-y-2 text-night-300">
                                  {order.devices.map((device, index) => (
                                    <p key={index} className="flex justify-between gap-4">
                                      <span>
                                        <span className="text-white">{device.name}</span> {device.storage}, {device.condition}
                                      </span>
                                      <span className="text-white">£{device.price.toLocaleString()}</span>
                                    </p>
                                  ))}
                                  {order.counterOffer?.status && order.counterOffer.status !== 'none' && (
                                    <p className="flex justify-between gap-4">
                                      <StatusText
                                        status={order.counterOffer.status}
                                        label={`Counter offer ${order.counterOffer.status}`}
                                      />
                                      <span className="text-white">£{order.counterOffer.amendedPrice.toFixed(2)}</span>
                                    </p>
                                  )}
                                  <p className="flex justify-between gap-4">
                                    Ordered
                                    <span>{formatDate(order.orderDate)}</span>
                                  </p>
                                  {order.deliveryDate && (
                                    <p className="flex justify-between gap-4">
                                      Delivered
                                      <span>{formatDate(order.deliveryDate)}</span>
                                    </p>
                                  )}
                                  <p className="flex justify-between gap-4">
                                    Payment
                                    <StatusText status={order.paymentStatus} />
                                  </p>
                                </div>
                              </div>

                              <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-white/[0.06] pt-5">
                                <select
                                  value={order.status}
                                  aria-label="Order status"
                                  onChange={(e) => handleUpdateOrderStatus(order.id, e.target.value)}
                                  className="field !w-48 !py-2"
                                >
                                  {!orderStatuses.some((status) => status.name === order.status) && (
                                    <option value={order.status}>{statusOf(order).label || order.status}</option>
                                  )}
                                  {orderStatuses.map((status) => (
                                    <option key={status._id} value={status.name}>{status.label || status.name}</option>
                                  ))}
                                </select>
                                <button
                                  type="button"
                                  onClick={() =>
                                    setCounterOfferModal({
                                      isOpen: true,
                                      order: {
                                        id: order.id,
                                        orderNumber: order.orderNumber,
                                        customerName: order.customerName,
                                        deviceName: order.devices[0]?.name,
                                        amount: order.totalAmount,
                                      },
                                    })
                                  }
                                  disabled={['counter_offer_pending', 'completed', 'cancelled'].includes(order.status)}
                                  className="btn-outline !px-5 !py-2"
                                >
                                  Counter offer
                                </button>
                                <button type="button" onClick={() => handleDownloadInvoice(order)} className="btn-outline !px-5 !py-2">
                                  Invoice
                                </button>
                              </div>
                            </div>
                          )}
                        </li>
                      ))}
                    </ul>

                    <Pagination currentPage={currentPage} totalPages={totalPages} onPageChange={setCurrentPage} />
                  </>
                )}
              </>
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
