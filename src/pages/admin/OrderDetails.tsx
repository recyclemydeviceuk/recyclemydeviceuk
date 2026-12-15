import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, User, Package, MapPin, Phone, Mail, Calendar, Edit2, Save, X } from 'lucide-react';
import AdminSidebar from '../../components/AdminSidebar';
import { adminAPI } from '../../services/api';

interface OrderDetails {
  id: string;
  orderNumber: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  device: string;
  condition: string;
  network: string;
  postageOption: string;
  offerPrice: number;
  recycler: string;
  status: 'pending' | 'confirmed' | 'collected' | 'completed' | 'cancelled';
  paymentStatus: 'pending' | 'paid' | 'failed';
  createdAt: string;
  address: string;
  notes: string;
}

const OrderDetailsPage: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const [loading, setLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [orderData, setOrderData] = useState<OrderDetails | null>(null);
  const [editData, setEditData] = useState<OrderDetails | null>(null);
  const [orderStatuses, setOrderStatuses] = useState<any[]>([]);

  useEffect(() => {
    const loadData = async () => {
      if (!id) return;
      
      try {
        // Fetch statuses and order data in parallel
        const [orderRes, orderStatusRes]: any[] = await Promise.all([
          adminAPI.orders.getById(id),
          adminAPI.utilities.getOrderStatuses()
        ]);

        // Set statuses
        if (orderStatusRes.success) {
          setOrderStatuses(orderStatusRes.data);
        }
        
        // Set order data
        if (orderRes.success) {
          const order = orderRes.data;
          const formattedOrder: OrderDetails = {
            id: order._id,
            orderNumber: order.orderNumber,
            customerName: order.customerName,
            customerEmail: order.customerEmail,
            customerPhone: order.customerPhone,
            device: order.deviceId?.name || 'N/A',
            condition: order.deviceCondition,
            network: order.network || 'Unlocked',
            postageOption: order.postageOption || 'print_label',
            offerPrice: order.amount,
            recycler: order.recyclerId?.companyName || 'Not Assigned',
            status: order.status,
            paymentStatus: order.paymentStatus,
            createdAt: new Date(order.createdAt).toISOString().split('T')[0],
            address: `${order.address || ''}, ${order.city || ''}, ${order.postcode || ''}`.trim(),
            notes: order.notes || ''
          };

          setOrderData(formattedOrder);
          setEditData(formattedOrder);
        }
      } catch (error) {
        console.error('Error loading order:', error);
        alert('Failed to load order details');
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [id]);

  const handleEdit = () => {
    setIsEditing(true);
  };

  const handleCancel = () => {
    setEditData(orderData);
    setIsEditing(false);
  };

  const handleSave = async () => {
    if (!editData || !id) return;
    
    try {
      // Update order status (payment status is automatic based on order status)
      await adminAPI.orders.updateStatus(id, editData.status, editData.notes);
      
      setOrderData(editData);
      setIsEditing(false);
      alert('Order updated successfully!');
    } catch (error) {
      console.error('Error saving order:', error);
      alert('Failed to update order');
    }
  };

  const handleInputChange = (field: keyof OrderDetails, value: any) => {
    setEditData(prev => prev ? { ...prev, [field]: value } : null);
  };

  const getStatusColor = (status: string) => {
    const colors = {
      pending: 'bg-yellow-500/15 text-yellow-300 border-yellow-500/35',
      confirmed: 'bg-blue-500/15 text-blue-300 border-blue-400/35',
      collected: 'bg-purple-500/15 text-purple-300 border-purple-400/35',
      completed: 'bg-brand/15 text-brand border-brand/35',
      cancelled: 'bg-red-500/15 text-red-300 border-red-500/35',
    };
    return colors[status as keyof typeof colors] || 'bg-white/[0.05] text-night-200';
  };

  const getPaymentStatusColor = (status: string) => {
    const colors = {
      pending: 'bg-yellow-500/15 text-yellow-300',
      paid: 'bg-brand/15 text-brand',
      failed: 'bg-red-500/15 text-red-300',
    };
    return colors[status as keyof typeof colors] || 'bg-white/[0.05] text-night-200';
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-night-950 flex">
        <AdminSidebar />
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <div className="w-16 h-16 border-4 border-brand border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
            <p className="text-night-300">Loading order details...</p>
          </div>
        </div>
      </div>
    );
  }

  if (!orderData || !editData) {
    return (
      <div className="min-h-screen bg-night-950 flex">
        <AdminSidebar />
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <p className="text-night-300">Order not found</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-night-950 flex">
      <AdminSidebar />
      <div className="flex-1 flex flex-col">
        {/* Header */}
        <header className="sticky top-0 z-30 border-b border-white/[0.06] bg-night-950/75 backdrop-blur-xl">
          <div className="px-8 py-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <button
                  onClick={() => navigate('/panel/orders')}
                  className="p-2 hover:bg-white/[0.07] rounded-xl transition-all duration-200"
                >
                  <ArrowLeft className="w-5 h-5 text-night-300" />
                </button>
                <div>
                  <h1 className="text-2xl font-bold text-night-50">Order Details</h1>
                  <p className="text-sm text-night-300 mt-1">{orderData.orderNumber}</p>
                </div>
              </div>
              <div className="flex items-center space-x-3">
                {!isEditing ? (
                  <button
                    onClick={handleEdit}
                    className="flex items-center space-x-2 px-6 py-3 bg-brand hover:bg-brand-200 text-night-950 rounded-xl transition-all duration-200 font-semibold"
                  >
                    <Edit2 className="w-4 h-4" />
                    <span>Edit Order</span>
                  </button>
                ) : (
                  <>
                    <button
                      onClick={handleCancel}
                      className="flex items-center space-x-2 px-6 py-3 border border-white/[0.12] text-night-200 rounded-xl transition-all duration-200 font-semibold hover:bg-white/[0.04]"
                    >
                      <X className="w-4 h-4" />
                      <span>Cancel</span>
                    </button>
                    <button
                      onClick={handleSave}
                      className="flex items-center space-x-2 px-6 py-3 bg-brand hover:bg-brand-200 text-night-950 rounded-xl transition-all duration-200 font-semibold"
                    >
                      <Save className="w-4 h-4" />
                      <span>Save Changes</span>
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>
        </header>

        {/* Main Content */}
        <main className="flex-1 overflow-y-auto p-8">
          <div className="max-w-5xl mx-auto space-y-6">
            {/* Status Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Order Status */}
              <div className="bg-night-900 rounded-2xl border border-white/[0.08] shadow-lg overflow-hidden">
                <div className="bg-gradient-to-r from-brand/[0.16] via-night-900 to-night-900 border border-brand/20 px-6 py-4">
                  <h2 className="text-lg font-bold text-white">Order Status</h2>
                </div>
                <div className="p-6">
                  {isEditing ? (
                    <select
                      value={editData.status}
                      onChange={(e) => handleInputChange('status', e.target.value)}
                      className="w-full px-4 py-3 border border-white/[0.08] rounded-xl focus:outline-none focus:ring-2 focus:ring-brand/40 bg-night-900 cursor-pointer"
                    >
                      {orderStatuses.map((status) => (
                        <option key={status.name} value={status.name}>
                          {status.label || status.name.charAt(0).toUpperCase() + status.name.slice(1)}
                        </option>
                      ))}
                    </select>
                  ) : (
                    <span className={`inline-flex px-4 py-2 rounded-full text-sm font-semibold border ${getStatusColor(orderData.status)}`}>
                      {orderData.status.charAt(0).toUpperCase() + orderData.status.slice(1)}
                    </span>
                  )}
                </div>
              </div>

              {/* Payment Status */}
              <div className="bg-night-900 rounded-2xl border border-white/[0.08] shadow-lg overflow-hidden">
                <div className="bg-gradient-to-r from-brand/[0.16] via-night-900 to-night-900 border border-brand/20 px-6 py-4">
                  <h2 className="text-lg font-bold text-white">Payment Status</h2>
                </div>
                <div className="p-6">
                  <span className={`inline-flex px-4 py-2 rounded-full text-sm font-semibold ${getPaymentStatusColor(orderData.paymentStatus)}`}>
                    {orderData.paymentStatus.charAt(0).toUpperCase() + orderData.paymentStatus.slice(1)}
                  </span>
                  <div className="mt-4 p-3 bg-blue-500/10 rounded-xl border border-blue-400/25">
                    <p className="text-xs text-night-300 leading-relaxed">
                      <strong>Note:</strong> Payment status is automatically set to "Paid" when order is "Completed", otherwise it's "Pending".
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Customer Information */}
            <div className="bg-night-900 rounded-2xl border border-white/[0.08] shadow-lg overflow-hidden">
              <div className="bg-gradient-to-r from-brand/[0.16] via-night-900 to-night-900 border border-brand/20 px-6 py-4">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-white/20 backdrop-blur-sm rounded-xl flex items-center justify-center">
                    <User className="w-5 h-5 text-white" />
                  </div>
                  <h2 className="text-lg font-bold text-white">Customer Information</h2>
                </div>
              </div>
              <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-semibold text-night-200 mb-2">Name</label>
                  {isEditing ? (
                    <input
                      type="text"
                      value={editData.customerName}
                      onChange={(e) => handleInputChange('customerName', e.target.value)}
                      className="w-full px-4 py-3 border border-white/[0.08] rounded-xl focus:outline-none focus:ring-2 focus:ring-brand/40"
                    />
                  ) : (
                    <div className="flex items-center space-x-2">
                      <User className="w-5 h-5 text-night-500" />
                      <p className="text-white">{orderData.customerName}</p>
                    </div>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-semibold text-night-200 mb-2">Email</label>
                  {isEditing ? (
                    <input
                      type="email"
                      value={editData.customerEmail}
                      onChange={(e) => handleInputChange('customerEmail', e.target.value)}
                      className="w-full px-4 py-3 border border-white/[0.08] rounded-xl focus:outline-none focus:ring-2 focus:ring-brand/40"
                    />
                  ) : (
                    <div className="flex items-center space-x-2">
                      <Mail className="w-5 h-5 text-night-500" />
                      <p className="text-white">{orderData.customerEmail}</p>
                    </div>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-semibold text-night-200 mb-2">Phone</label>
                  {isEditing ? (
                    <input
                      type="tel"
                      value={editData.customerPhone}
                      onChange={(e) => handleInputChange('customerPhone', e.target.value)}
                      className="w-full px-4 py-3 border border-white/[0.08] rounded-xl focus:outline-none focus:ring-2 focus:ring-brand/40"
                    />
                  ) : (
                    <div className="flex items-center space-x-2">
                      <Phone className="w-5 h-5 text-night-500" />
                      <p className="text-white">{orderData.customerPhone}</p>
                    </div>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-semibold text-night-200 mb-2">Order Date</label>
                  <div className="flex items-center space-x-2">
                    <Calendar className="w-5 h-5 text-night-500" />
                    <p className="text-white">{orderData.createdAt}</p>
                  </div>
                </div>

                <div className="md:col-span-2">
                  <label className="block text-sm font-semibold text-night-200 mb-2">Address</label>
                  {isEditing ? (
                    <textarea
                      value={editData.address}
                      onChange={(e) => handleInputChange('address', e.target.value)}
                      rows={2}
                      className="w-full px-4 py-3 border border-white/[0.08] rounded-xl focus:outline-none focus:ring-2 focus:ring-brand/40 resize-none"
                    />
                  ) : (
                    <div className="flex items-start space-x-2">
                      <MapPin className="w-5 h-5 text-night-500 mt-1" />
                      <p className="text-white">{orderData.address}</p>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Device Information */}
            <div className="bg-night-900 rounded-2xl border border-white/[0.08] shadow-lg overflow-hidden">
              <div className="bg-gradient-to-r from-orange-500/[0.18] to-orange-500/[0.04] border-b border-orange-500/25 px-6 py-4">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-white/20 backdrop-blur-sm rounded-xl flex items-center justify-center">
                    <Package className="w-5 h-5 text-white" />
                  </div>
                  <h2 className="text-lg font-bold text-white">Device Information</h2>
                </div>
              </div>
              <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-semibold text-night-200 mb-2">Device</label>
                  {isEditing ? (
                    <input
                      type="text"
                      value={editData.device}
                      onChange={(e) => handleInputChange('device', e.target.value)}
                      className="w-full px-4 py-3 border border-white/[0.08] rounded-xl focus:outline-none focus:ring-2 focus:ring-brand/40"
                    />
                  ) : (
                    <p className="text-white font-semibold">{orderData.device}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-semibold text-night-200 mb-2">Network</label>
                  <p className="text-white font-semibold">{orderData.network}</p>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-night-200 mb-2">Postage Option</label>
                  <span className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-sm font-semibold ${
                    orderData.postageOption === 'send_pack'
                      ? 'bg-blue-500/15 text-blue-300'
                      : 'bg-brand/15 text-brand'
                  }`}>
                    {orderData.postageOption === 'send_pack' ? '📦 Send a Pack From Us' : '🖨️ Print Our Label'}
                  </span>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-night-200 mb-2">Condition</label>
                  {isEditing ? (
                    <select
                      value={editData.condition}
                      onChange={(e) => handleInputChange('condition', e.target.value)}
                      className="w-full px-4 py-3 border border-white/[0.08] rounded-xl focus:outline-none focus:ring-2 focus:ring-brand/40 bg-night-900 cursor-pointer"
                    >
                      <option value="Excellent">Excellent</option>
                      <option value="Good">Good</option>
                      <option value="Fair">Fair</option>
                      <option value="Poor">Poor</option>
                      <option value="Broken">Broken</option>
                    </select>
                  ) : (
                    <p className="text-white font-semibold">{orderData.condition}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-semibold text-night-200 mb-2">Recycler</label>
                  {isEditing ? (
                    <select
                      value={editData.recycler}
                      onChange={(e) => handleInputChange('recycler', e.target.value)}
                      className="w-full px-4 py-3 border border-white/[0.08] rounded-xl focus:outline-none focus:ring-2 focus:ring-brand/40 bg-night-900 cursor-pointer"
                    >
                      <option value="GreenTech Recyclers">GreenTech Recyclers</option>
                      <option value="EcoMobile Solutions">EcoMobile Solutions</option>
                      <option value="TechRecycle UK">TechRecycle UK</option>
                      <option value="Mobile Refresh">Mobile Refresh</option>
                      <option value="CircularTech">CircularTech</option>
                    </select>
                  ) : (
                    <p className="text-white font-semibold">{orderData.recycler}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-semibold text-night-200 mb-2">Offer Price</label>
                  {isEditing ? (
                    <div className="relative">
                      <span className="absolute left-4 top-1/2 -translate-y-1/2 text-night-400">£</span>
                      <input
                        type="number"
                        value={editData.offerPrice}
                        onChange={(e) => handleInputChange('offerPrice', parseFloat(e.target.value))}
                        className="w-full pl-8 pr-4 py-3 border border-white/[0.08] rounded-xl focus:outline-none focus:ring-2 focus:ring-brand/40"
                      />
                    </div>
                  ) : (
                    <p className="text-2xl font-bold text-brand">£{Math.round(orderData.offerPrice)}</p>
                  )}
                </div>
              </div>
            </div>

            {/* Order Notes */}
            <div className="bg-night-900 rounded-2xl border border-white/[0.08] shadow-lg overflow-hidden">
              <div className="bg-gradient-to-r from-orange-500/[0.18] to-orange-500/[0.04] border-b border-orange-500/25 px-6 py-4">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-white/20 backdrop-blur-sm rounded-xl flex items-center justify-center">
                    <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                  </div>
                  <h2 className="text-lg font-bold text-white">Order Notes</h2>
                </div>
              </div>
              <div className="p-6">
                {isEditing ? (
                  <textarea
                    value={editData.notes}
                    onChange={(e) => handleInputChange('notes', e.target.value)}
                    rows={4}
                    placeholder="Add special instructions or notes about this order..."
                    className="w-full px-4 py-3 border border-white/[0.08] rounded-xl focus:outline-none focus:ring-2 focus:ring-brand/40 resize-none bg-white/[0.03]"
                  />
                ) : orderData.notes ? (
                  <div className="bg-gradient-to-br from-amber-500/10 to-orange-500/5 rounded-xl p-4 border border-amber-500/25">
                    <p className="text-night-50 leading-relaxed italic">"{orderData.notes}"</p>
                  </div>
                ) : (
                  <p className="text-night-400 italic">No notes added for this order</p>
                )}
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};

export default OrderDetailsPage;
