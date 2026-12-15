import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import AdminSidebar from '../../components/AdminSidebar';
import PanelDetails from '../../components/PanelDetails';
import StatusText from '../../components/StatusText';
import PanelHeader from '../../components/PanelHeader';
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
      <div className="flex min-w-0 flex-1 flex-col">
        <PanelHeader title={`Order ${orderData.orderNumber}`} backTo="/panel/orders">
          {!isEditing ? (
            <button type="button" onClick={handleEdit} className="btn-outline !px-5 !py-2">
              Edit
            </button>
          ) : (
            <>
              <button type="button" onClick={handleCancel} className="btn-outline !px-5 !py-2">
                Cancel
              </button>
              <button type="button" onClick={handleSave} className="btn-accent !px-5 !py-2">
                Save
              </button>
            </>
          )}
        </PanelHeader>

        {/* Main Content */}
        <main className="flex-1 px-4 py-6 md:p-8">
          <div className="max-w-2xl">
            {isEditing ? (
              <div className="space-y-5">
                <div>
                  <label htmlFor="status" className="field-label">Status</label>
                  <select
                    id="status"
                    value={editData.status}
                    onChange={(e) => handleInputChange('status', e.target.value)}
                    className="field"
                  >
                    {orderStatuses.map((status) => (
                      <option key={status.name} value={status.name}>
                        {status.label || status.name.charAt(0).toUpperCase() + status.name.slice(1)}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="notes" className="field-label">Notes</label>
                  <textarea
                    id="notes"
                    value={editData.notes}
                    onChange={(e) => handleInputChange('notes', e.target.value)}
                    rows={4}
                    className="field resize-none"
                  />
                </div>
              </div>
            ) : (
              <>
                <p className="font-display text-2xl font-bold text-white">{orderData.device}</p>
                <p className="mt-1 text-night-400">{orderData.condition}, {orderData.network}</p>
                <p className="mb-6 mt-4 font-display text-4xl font-bold text-brand">£{Math.round(orderData.offerPrice)}</p>
                <PanelDetails
                  items={[
                    { label: 'Status', value: <StatusText status={orderData.status} /> },
                    { label: 'Payment', value: <StatusText status={orderData.paymentStatus} /> },
                    { label: 'Recycler', value: orderData.recycler },
                    { label: 'Customer', value: orderData.customerName },
                    { label: 'Email', value: orderData.customerEmail },
                    { label: 'Phone', value: orderData.customerPhone },
                    { label: 'Address', value: orderData.address },
                    { label: 'Postage', value: orderData.postageOption === 'send_pack' ? 'Send a pack' : 'Customer prints label' },
                    { label: 'Ordered', value: new Date(orderData.createdAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) },
                    { label: 'Notes', value: orderData.notes },
                  ]}
                />
              </>
            )}
          </div>
        </main>
      </div>
    </div>
  );
};

export default OrderDetailsPage;
