import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import AdminSidebar from '../../components/AdminSidebar';
import Stars from '../../components/Stars';
import StatusText from '../../components/StatusText';
import PanelStats from '../../components/PanelStats';
import PanelHeader from '../../components/PanelHeader';
import Pagination from '../../components/Pagination';
import { adminAPI } from '../../services/api';

interface Review {
  _id: string;
  recyclerId: {
    _id: string;
    companyName: string;
  };
  orderId: {
    orderNumber: string;
    customerName: string;
    customerEmail: string;
  };
  rating: number;
  comment: string;
  status: 'pending' | 'approved' | 'rejected';
  createdAt: string;
}

interface ReviewStats {
  totalReviews: number;
  approvedReviews: number;
  pendingReviews: number;
  rejectedReviews: number;
  averageRating: number;
}

const AdminReviews: React.FC = () => {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [filterRating, setFilterRating] = useState('all');
  const [filterStatus, setFilterStatus] = useState('all');
  const [reviews, setReviews] = useState<Review[]>([]);
  const [stats, setStats] = useState<ReviewStats>({
    totalReviews: 0,
    approvedReviews: 0,
    pendingReviews: 0,
    rejectedReviews: 0,
    averageRating: 0,
  });
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    pages: 0,
  });
  const [successMessage, setSuccessMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    loadReviews();
    loadStats();
  }, [filterStatus, searchQuery, pagination.page]);

  const loadReviews = async () => {
    try {
      setLoading(true);
      const params: any = {
        page: pagination.page,
        limit: pagination.limit,
      };
      if (filterStatus !== 'all') params.status = filterStatus;
      if (searchQuery) params.search = searchQuery;
      
      const response: any = await adminAPI.reviews.getAll(params);
      setReviews(response.data || []);
      
      if (response.pagination) {
        setPagination(prev => ({
          ...prev,
          total: response.pagination.total,
          pages: response.pagination.pages,
        }));
      }
    } catch (error) {
      console.error('Error loading reviews:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadStats = async () => {
    try {
      const response: any = await adminAPI.reviews.getStats();
      if (response.data) {
        setStats(response.data);
      }
    } catch (error) {
      console.error('Error loading stats:', error);
    }
  };

  const showSuccess = (message: string) => {
    setSuccessMessage(message);
    setTimeout(() => setSuccessMessage(''), 3000);
  };

  const showError = (message: string) => {
    setErrorMessage(message);
    setTimeout(() => setErrorMessage(''), 3000);
  };

  const handleApprove = async (id: string) => {
    try {
      await adminAPI.reviews.approve(id);
      showSuccess('Review approved successfully!');
      loadReviews();
      loadStats();
    } catch (error: any) {
      console.error('Error approving review:', error);
      showError(error.message || 'Failed to approve review');
    }
  };

  const handleReject = async (id: string) => {
    try {
      await adminAPI.reviews.reject(id);
      showSuccess('Review rejected successfully!');
      loadReviews();
      loadStats();
    } catch (error: any) {
      console.error('Error rejecting review:', error);
      showError(error.message || 'Failed to reject review');
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this review?')) return;
    
    try {
      await adminAPI.reviews.delete(id);
      showSuccess('Review deleted successfully!');
      loadReviews();
      loadStats();
    } catch (error: any) {
      console.error('Error deleting review:', error);
      showError(error.message || 'Failed to delete review');
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('adminAuth');
    localStorage.removeItem('adminEmail');
    sessionStorage.removeItem('adminToken');
    sessionStorage.removeItem('sessionToken');
    navigate('/panel/login');
  };

  const filteredReviews = reviews.filter(review => {
    const matchesSearch = searchQuery === '' ||
      review.recyclerId?.companyName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      review.orderId?.customerName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      review.orderId?.orderNumber?.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesRating = filterRating === 'all' || 
      (filterRating === '5' && review.rating === 5) ||
      (filterRating === '4+' && review.rating >= 4) ||
      (filterRating === '3+' && review.rating >= 3) ||
      (filterRating === 'below3' && review.rating < 3);

    return matchesSearch && matchesRating;
  });

  return (
    <div className="min-h-screen bg-night-950 flex">
      <AdminSidebar />
      <div className="flex min-w-0 flex-1 flex-col">
        <PanelHeader title="Reviews" onLogout={handleLogout} />

        {/* Main Content */}
        <main className="flex-1 px-4 py-6 md:p-8">
          <div className="max-w-5xl">
            {(successMessage || errorMessage) && (
              <p role="status" className={`mb-6 text-sm ${errorMessage ? 'text-red-300' : 'text-brand'}`}>
                {errorMessage || successMessage}
              </p>
            )}

            <PanelStats
              items={[
                { label: 'Pending', value: stats.pendingReviews },
                { label: 'Approved', value: stats.approvedReviews },
                { label: 'Average rating', value: stats.averageRating.toFixed(1) },
              ]}
            />

            <div className="flex flex-col gap-3 md:flex-row">
              <input
                type="text"
                placeholder="Search reviews"
                aria-label="Search reviews"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="field flex-1"
              />
              <select
                value={filterRating}
                aria-label="Rating"
                onChange={(e) => setFilterRating(e.target.value)}
                className="field md:w-44"
              >
                <option value="all">All ratings</option>
                <option value="5">5 stars</option>
                <option value="4+">4 stars and up</option>
                <option value="3+">3 stars and up</option>
                <option value="below3">Below 3 stars</option>
              </select>
              <select
                value={filterStatus}
                aria-label="Status"
                onChange={(e) => setFilterStatus(e.target.value)}
                className="field md:w-44"
              >
                <option value="all">All statuses</option>
                <option value="pending">Pending</option>
                <option value="approved">Approved</option>
                <option value="rejected">Rejected</option>
              </select>
            </div>

            {loading ? (
              <p className="py-16 text-center text-night-400">Loading reviews…</p>
            ) : filteredReviews.length === 0 ? (
              <p className="py-16 text-center text-night-400">No reviews found.</p>
            ) : (
              <ul className="mt-4 divide-y divide-white/[0.06]">
                {filteredReviews.map((review) => (
                  <li key={review._id} className="py-6">
                    <div className="flex items-center gap-4">
                      <Stars rating={review.rating} />
                      <p className="min-w-0 flex-1 truncate text-sm text-night-400">
                        {review.orderId?.customerName || 'Anonymous'} on {review.recyclerId?.companyName || 'a removed recycler'}
                      </p>
                      <StatusText status={review.status} />
                    </div>
                    <p className="mt-3 text-white">{review.comment}</p>
                    <div className="mt-3 flex gap-5 text-sm">
                      {review.status === 'pending' && (
                        <>
                          <button type="button" onClick={() => handleApprove(review._id)} className="text-brand hover:text-brand-200">
                            Approve
                          </button>
                          <button type="button" onClick={() => handleReject(review._id)} className="text-night-300 hover:text-white">
                            Reject
                          </button>
                        </>
                      )}
                      <button type="button" onClick={() => handleDelete(review._id)} className="text-night-400 hover:text-red-300">
                        Delete
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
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

export default AdminReviews;
