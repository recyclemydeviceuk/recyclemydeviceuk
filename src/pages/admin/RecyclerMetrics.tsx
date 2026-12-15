import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import AdminSidebar from '../../components/AdminSidebar';
import PanelModal from '../../components/PanelModal';
import PanelStats from '../../components/PanelStats';
import PanelHeader from '../../components/PanelHeader';
import Pagination from '../../components/Pagination';
import { adminAPI } from '../../services/api';

interface RecyclerMetric {
  id: string;
  companyName: string;
  contactPerson: string;
  status: 'active' | 'inactive';
  totalCustomers: number;
  totalDevicesPurchased: number;
  totalPayout: number;
  averageDevicePrice: number;
  lastPurchaseDate: string;
  growthRate: number;
  topBrands: string[];
  rating: number;
  reviewCount: number;
  businessStatus: string;
  businessActive: boolean;
  logo?: string;
  email: string;
  phone: string;
  address: string;
  description: string;
  sellingPoints: string[];
}

const RecyclerMetrics: React.FC = () => {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'inactive'>('all');
  const [selectedRecycler, setSelectedRecycler] = useState<RecyclerMetric | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [showReasonModal, setShowReasonModal] = useState(false);
  const [actionType, setActionType] = useState<'disable' | 'enable'>('disable');
  const [reason, setReason] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [recyclerMetrics, setRecyclerMetrics] = useState<RecyclerMetric[]>([]);
  const [loading, setLoading] = useState(true);
  const [overview, setOverview] = useState({ totalRevenue: 0, totalOrders: 0, totalCustomers: 0, averageRating: 0 });
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    pages: 0,
  });

  useEffect(() => {
    loadRecyclerMetrics();
  }, [searchQuery, statusFilter, pagination.page]);

  const loadRecyclerMetrics = async () => {
    try {
      setLoading(true);
      const params: any = {
        page: pagination.page,
        limit: pagination.limit,
      };
      if (searchQuery) params.search = searchQuery;
      if (statusFilter !== 'all') params.status = statusFilter;
      
      const response: any = await adminAPI.metrics.getRecyclers(params);
      setRecyclerMetrics(response.data.metrics || []);
      setOverview(response.data.overview || { totalRevenue: 0, totalOrders: 0, totalCustomers: 0, averageRating: 0 });
      
      if (response.pagination) {
        setPagination(prev => ({
          ...prev,
          total: response.pagination.total,
          pages: response.pagination.pages,
        }));
      }
    } catch (error) {
      console.error('Error loading recycler metrics:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('adminAuth');
    localStorage.removeItem('adminEmail');
    sessionStorage.removeItem('adminToken');
    sessionStorage.removeItem('sessionToken');
    navigate('/panel/login');
  };

  const handleStatusChange = async () => {
    if (!selectedRecycler || !reason.trim()) {
      alert('Please provide a reason for this action');
      return;
    }

    try {
      setSubmitting(true);
      
      const response: any = actionType === 'disable'
        ? await adminAPI.recyclers.suspend(selectedRecycler.id, reason)
        : await adminAPI.recyclers.activate(selectedRecycler.id, reason);

      if (response?.success) {
        alert(`Partner ${actionType === 'disable' ? 'disabled' : 'enabled'} successfully! Email sent to ${selectedRecycler.email}`);
        setShowReasonModal(false);
        setShowModal(false);
        setReason('');
        loadRecyclerMetrics();
      }
    } catch (error: any) {
      console.error('Status change error:', error);
      alert(error.response?.data?.message || `Failed to ${actionType} partner`);
    } finally {
      setSubmitting(false);
    }
  };

  // All data now comes from backend API via adminAPI.metrics.getRecyclers()

  // Use backend overview stats
  const totalDevices = overview.totalOrders || 0;
  const totalRevenue = overview.totalRevenue || 0;
  const activeRecyclers = recyclerMetrics.filter(m => m.status === 'active').length;

  return (
    <div className="min-h-screen bg-night-950 flex">
      <AdminSidebar />
      <div className="flex min-w-0 flex-1 flex-col">
        <PanelHeader title="Recycler metrics" onLogout={handleLogout} />

        {/* Main Content */}
        <main className="flex-1 px-4 py-6 md:p-8">
          <div className="max-w-5xl">
            {loading ? (
              <p className="py-16 text-center text-night-400">Loading metrics…</p>
            ) : (
              <>
            <PanelStats
              items={[
                { label: 'Active recyclers', value: activeRecyclers },
                { label: 'Devices bought', value: totalDevices },
                { label: 'Total payout', value: `£${Math.floor(totalRevenue).toLocaleString()}` },
              ]}
            />

            <div className="flex flex-col gap-3 md:flex-row">
              <input
                type="text"
                placeholder="Search recyclers"
                aria-label="Search recyclers"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="field flex-1"
              />
              <select
                value={statusFilter}
                aria-label="Status"
                onChange={(e) => setStatusFilter(e.target.value as 'all' | 'active' | 'inactive')}
                className="field md:w-44"
              >
                <option value="all">All statuses</option>
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </select>
            </div>

            {recyclerMetrics.length === 0 ? (
              <p className="py-16 text-center text-night-400">No recyclers found.</p>
            ) : (
              <div className="relative mt-5 overflow-x-auto">
                <table className="w-full min-w-[560px] text-left text-sm">
                  <thead className="text-night-400">
                    <tr className="border-b border-white/[0.08]">
                      <th className="py-3 pr-6 font-medium">Recycler</th>
                      <th className="py-3 pr-6 font-medium">Customers</th>
                      <th className="py-3 pr-6 font-medium">Devices</th>
                      <th className="py-3 pr-6 font-medium">Payout</th>
                      <th className="py-3 pr-6 font-medium">Rating</th>
                      <th className="py-3"><span className="sr-only">Details</span></th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/[0.06] text-night-200">
                    {recyclerMetrics.map((metric) => (
                      <tr key={metric.id}>
                        <td className="py-4 pr-6 font-medium text-white">
                          {metric.companyName}
                          {metric.status !== 'active' && <span className="ml-2 font-normal text-night-400">Inactive</span>}
                        </td>
                        <td className="py-4 pr-6">{metric.totalCustomers}</td>
                        <td className="py-4 pr-6">{metric.totalDevicesPurchased}</td>
                        <td className="py-4 pr-6">£{Math.floor(metric.totalPayout).toLocaleString()}</td>
                        <td className="py-4 pr-6">{metric.rating > 0 ? metric.rating.toFixed(1) : 'None yet'}</td>
                        <td className="py-4 text-right">
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedRecycler(metric);
                              setShowModal(true);
                            }}
                            className="text-brand hover:text-brand-200"
                          >
                            View
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            <Pagination
              currentPage={pagination.page}
              totalPages={pagination.pages}
              onPageChange={(page) => setPagination((prev) => ({ ...prev, page }))}
            />
              </>
            )}

            {showModal && selectedRecycler && (
              <PanelModal
                title={selectedRecycler.companyName}
                onClose={() => setShowModal(false)}
                closeLabel="Close"
                actions={
                  <button
                    type="button"
                    onClick={() => {
                      setActionType(selectedRecycler.businessActive ? 'disable' : 'enable');
                      setReason('');
                      setShowReasonModal(true);
                    }}
                    className={selectedRecycler.businessActive ? 'btn-outline !px-5 !py-2 !text-red-300' : 'btn-accent !px-5 !py-2'}
                  >
                    {selectedRecycler.businessActive ? 'Disable account' : 'Enable account'}
                  </button>
                }
              >
                <p className="text-night-300">{selectedRecycler.businessStatus}</p>
                <div className="space-y-1 text-white">
                  {[selectedRecycler.email, selectedRecycler.phone, selectedRecycler.address].filter(Boolean).map((line) => (
                    <p key={line}>{line}</p>
                  ))}
                </div>
                {selectedRecycler.description && <p className="text-sm text-night-300">{selectedRecycler.description}</p>}
                {selectedRecycler.sellingPoints.length > 0 && (
                  <p className="text-sm text-night-300">{selectedRecycler.sellingPoints.join(', ')}</p>
                )}
              </PanelModal>
            )}
          </div>
        </main>

      {showReasonModal && selectedRecycler && (
        <PanelModal
          title={`${actionType === 'disable' ? 'Disable' : 'Enable'} ${selectedRecycler.companyName}`}
          onClose={() => {
            setShowReasonModal(false);
            setReason('');
          }}
          closeDisabled={submitting}
          actions={
            <button
              type="button"
              onClick={handleStatusChange}
              disabled={!reason.trim() || submitting}
              className={`btn-accent !px-5 !py-2 ${actionType === 'disable' ? '!bg-red-500 !text-white !shadow-none hover:!bg-red-600' : ''}`}
            >
              {submitting ? 'Saving…' : actionType === 'disable' ? 'Disable account' : 'Enable account'}
            </button>
          }
        >
          <p className="text-night-300">
            {actionType === 'disable' ? 'They will not be able to sign in.' : 'They will be able to sign in again.'}
          </p>
          <div>
            <label htmlFor="reason" className="field-label">Reason, emailed to {selectedRecycler.email}</label>
            <textarea
              id="reason"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              className="field resize-none"
              rows={4}
              maxLength={500}
            />
          </div>
        </PanelModal>
      )}

      </div>
    </div>
  );
};

export default RecyclerMetrics;
