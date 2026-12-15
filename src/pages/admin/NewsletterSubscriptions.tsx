import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import AdminSidebar from '../../components/AdminSidebar';
import PanelStats from '../../components/PanelStats';
import PanelHeader from '../../components/PanelHeader';
import Pagination from '../../components/Pagination';
import { adminAPI } from '../../services/api';

interface NewsletterSubscription {
  _id: string;
  email: string;
  status: 'active' | 'unsubscribed';
  createdAt: string;
  unsubscribedAt?: string;
}

interface NewsletterStats {
  totalSubscribers: number;
  activeSubscribers: number;
  unsubscribedCount: number;
  recentSubscriptions: number;
}

const NewsletterSubscriptions: React.FC = () => {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedSubscriptions, setSelectedSubscriptions] = useState<string[]>([]);
  const [subscriptions, setSubscriptions] = useState<NewsletterSubscription[]>([]);
  const [stats, setStats] = useState<NewsletterStats>({
    totalSubscribers: 0,
    activeSubscribers: 0,
    unsubscribedCount: 0,
    recentSubscriptions: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [actionLoading, setActionLoading] = useState(false);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    pages: 0,
  });

  const handleLogout = () => {
    sessionStorage.removeItem('adminAuth');
    sessionStorage.removeItem('adminEmail');
    sessionStorage.removeItem('adminToken');
    navigate('/panel/login');
  };

  // Fetch newsletter subscriptions
  const fetchSubscriptions = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const params: any = {
        page: pagination.page,
        limit: pagination.limit,
      };
      if (statusFilter !== 'all') {
        params.status = statusFilter;
      }
      if (searchQuery) {
        params.search = searchQuery;
      }
      
      const response: any = await adminAPI.newsletters.getAll(params);
      
      if (response.success) {
        setSubscriptions(response.data || []);
        if (response.pagination) {
          setPagination(prev => ({
            ...prev,
            total: response.pagination.total,
            pages: response.pagination.pages,
          }));
        }
      } else {
        setError('Failed to fetch subscriptions');
      }
    } catch (err: any) {
      console.error('Error fetching subscriptions:', err);
      setError(err.message || 'Failed to load newsletter subscriptions');
    } finally {
      setLoading(false);
    }
  };

  // Fetch statistics
  const fetchStats = async () => {
    try {
      const response: any = await adminAPI.newsletters.getStats();
      
      if (response.success) {
        setStats(response.data);
      }
    } catch (err: any) {
      console.error('Error fetching stats:', err);
    }
  };

  // Initial load
  useEffect(() => {
    fetchSubscriptions();
    fetchStats();
  }, []);

  // Refetch when filters change
  useEffect(() => {
    const delayDebounce = setTimeout(() => {
      if (!loading) {
        fetchSubscriptions();
      }
    }, 500);

    return () => clearTimeout(delayDebounce);
  }, [searchQuery, statusFilter]);

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleString('en-GB', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const handleSelectAll = () => {
    if (selectedSubscriptions.length === subscriptions.length) {
      setSelectedSubscriptions([]);
    } else {
      setSelectedSubscriptions(subscriptions.map(sub => sub._id));
    }
  };

  const handleSelectOne = (id: string) => {
    if (selectedSubscriptions.includes(id)) {
      setSelectedSubscriptions(selectedSubscriptions.filter(subId => subId !== id));
    } else {
      setSelectedSubscriptions([...selectedSubscriptions, id]);
    }
  };

  const handleUpdateStatus = async (id: string, status: 'active' | 'unsubscribed') => {
    try {
      setActionLoading(true);
      await adminAPI.newsletters.updateStatus(id, status);
      
      // Update local state
      setSubscriptions(subscriptions.map(sub => 
        sub._id === id ? { ...sub, status, unsubscribedAt: status === 'unsubscribed' ? new Date().toISOString() : undefined } : sub
      ));
      
      // Refresh stats
      await fetchStats();
    } catch (err: any) {
      console.error('Error updating status:', err);
      alert(err.message || 'Failed to update status');
    } finally {
      setActionLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this subscription?')) return;
    
    try {
      setActionLoading(true);
      await adminAPI.newsletters.delete(id);
      
      // Update local state
      setSubscriptions(subscriptions.filter(sub => sub._id !== id));
      setSelectedSubscriptions(selectedSubscriptions.filter(subId => subId !== id));
      
      // Refresh stats
      await fetchStats();
      alert('Subscription deleted successfully');
    } catch (err: any) {
      console.error('Error deleting subscription:', err);
      alert(err.message || 'Failed to delete subscription');
    } finally {
      setActionLoading(false);
    }
  };

  const handleBulkDelete = async () => {
    if (selectedSubscriptions.length === 0) {
      alert('Please select subscriptions to delete');
      return;
    }
    
    if (!confirm(`Are you sure you want to delete ${selectedSubscriptions.length} subscription(s)?`)) return;
    
    try {
      setActionLoading(true);
      await adminAPI.newsletters.bulkDelete(selectedSubscriptions);
      
      // Update local state
      setSubscriptions(subscriptions.filter(sub => !selectedSubscriptions.includes(sub._id)));
      setSelectedSubscriptions([]);
      
      // Refresh stats
      await fetchStats();
      alert('Subscriptions deleted successfully');
    } catch (err: any) {
      console.error('Error deleting subscriptions:', err);
      alert(err.message || 'Failed to delete subscriptions');
    } finally {
      setActionLoading(false);
    }
  };

  const handleExport = async () => {
    try {
      setActionLoading(true);
      const params = statusFilter !== 'all' ? { status: statusFilter } : {};
      const blob: any = await adminAPI.newsletters.export(params);
      
      // Create download link
      const url = window.URL.createObjectURL(new Blob([blob]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `newsletter-subscriptions-${Date.now()}.csv`);
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (err: any) {
      console.error('Error exporting:', err);
      alert(err.message || 'Failed to export subscriptions');
    } finally {
      setActionLoading(false);
    }
  };

  const filteredSubscriptions = subscriptions;

  return (
    <div className="min-h-screen bg-night-950 flex">
      <AdminSidebar />
      <div className="flex min-w-0 flex-1 flex-col">
        <PanelHeader title="Newsletter" onLogout={handleLogout} />

        {/* Main Content */}
        <main className="flex-1 px-4 py-6 md:p-8">
          <div className="max-w-5xl">
            <PanelStats
              items={[
                { label: 'Active', value: stats.activeSubscribers },
                { label: 'Last 30 days', value: stats.recentSubscriptions },
                { label: 'Unsubscribed', value: stats.unsubscribedCount },
              ]}
            />

            <div className="flex flex-col gap-3 md:flex-row">
              <input
                type="text"
                placeholder="Search by email"
                aria-label="Search by email"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="field flex-1"
              />
              <select
                value={statusFilter}
                aria-label="Status"
                onChange={(e) => setStatusFilter(e.target.value)}
                className="field md:w-44"
              >
                <option value="all">All statuses</option>
                <option value="active">Active</option>
                <option value="unsubscribed">Unsubscribed</option>
              </select>
              <button type="button" onClick={handleExport} disabled={actionLoading} className="btn-outline">
                Export
              </button>
            </div>

            {loading && <p className="py-16 text-center text-night-400">Loading subscribers…</p>}

            {error && !loading && (
              <div role="alert" className="py-16 text-center">
                <p className="text-red-300">{error}</p>
                <button type="button" onClick={() => fetchSubscriptions()} className="btn-outline mt-5">Try again</button>
              </div>
            )}

            {!loading && !error && filteredSubscriptions.length === 0 && <p className="py-16 text-center text-night-400">No subscribers found.</p>}

            {!loading && !error && filteredSubscriptions.length > 0 && (
              <>
                <div className="mt-5 flex min-h-10 items-center justify-between text-sm text-night-400">
                  <label className="flex cursor-pointer items-center gap-4">
                    <input
                      type="checkbox"
                      checked={selectedSubscriptions.length === subscriptions.length}
                      onChange={handleSelectAll}
                      className="h-4 w-4 cursor-pointer accent-brand"
                    />
                    {selectedSubscriptions.length > 0 ? `${selectedSubscriptions.length} selected` : 'Select all'}
                  </label>
                  {selectedSubscriptions.length > 0 && (
                    <button type="button" onClick={handleBulkDelete} disabled={actionLoading} className="text-red-300 hover:text-red-200">
                      Delete selected
                    </button>
                  )}
                </div>

                <ul className="mt-2 divide-y divide-white/[0.06] border-t border-white/[0.06]">
                  {filteredSubscriptions.map((subscription) => (
                    <li key={subscription._id} className="flex flex-wrap items-center gap-x-4 gap-y-1.5 py-4 sm:flex-nowrap">
                      <input
                        type="checkbox"
                        checked={selectedSubscriptions.includes(subscription._id)}
                        onChange={() => handleSelectOne(subscription._id)}
                        aria-label={`Select ${subscription.email}`}
                        className="h-4 w-4 flex-shrink-0 cursor-pointer accent-brand"
                      />
                      <p className="min-w-[80%] flex-1 sm:min-w-0 truncate text-white">{subscription.email}</p>
                      <p className="hidden text-sm text-night-400 md:block">{formatDate(subscription.createdAt)}</p>
                      <button
                        type="button"
                        onClick={() =>
                          handleUpdateStatus(subscription._id, subscription.status === 'active' ? 'unsubscribed' : 'active')
                        }
                        disabled={actionLoading}
                        className="text-sm text-brand hover:text-brand-200 disabled:opacity-50"
                      >
                        {subscription.status === 'active' ? 'Unsubscribe' : 'Reactivate'}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(subscription._id)}
                        disabled={actionLoading}
                        className="text-sm text-night-400 hover:text-red-300 disabled:opacity-50"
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

export default NewsletterSubscriptions;
