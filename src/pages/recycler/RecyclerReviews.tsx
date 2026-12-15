import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { recyclerAuthService } from '../../services/recyclerAuth';
import { recyclerAPI } from '../../services/api';
import RecyclerSidebar from '../../components/RecyclerSidebar';
import Stars from '../../components/Stars';
import PanelStats from '../../components/PanelStats';
import PanelHeader from '../../components/PanelHeader';

interface Review {
  _id: string;
  customerName: string;
  customerEmail: string;
  rating: number;
  comment: string;
  orderId?: {
    _id: string;
    orderNumber: string;
    customerName: string;
    customerEmail: string;
  };
  status: string;
  createdAt: string;
  recyclerResponse?: string;
  respondedAt?: string;
}

interface ReviewStats {
  averageRating: number;
  totalReviews: number;
  recentReviews: number;
  ratingDistribution: Array<{ _id: number; count: number }>;
}

const RecyclerReviews: React.FC = () => {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [filterRating, setFilterRating] = useState('all');
  const [reviews, setReviews] = useState<Review[]>([]);
  const [stats, setStats] = useState<ReviewStats | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [selectedReview, setSelectedReview] = useState<Review | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [responseText, setResponseText] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    fetchReviews();
    fetchStats();
  }, []);

  const fetchReviews = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await recyclerAPI.reviews.getAll();
      console.log('Reviews response:', response);
      if (response?.data) {
        // Reviews are already filtered as approved by backend
        setReviews(response.data);
        console.log('Loaded reviews:', response.data.length);
      }
    } catch (error: any) {
      console.error('Error fetching reviews:', error);
      setError(error.message || 'Failed to load reviews');
    } finally {
      setIsLoading(false);
    }
  };

  const fetchStats = async () => {
    try {
      const response = await recyclerAPI.reviews.getStats();
      if (response?.data) {
        setStats(response.data);
      }
    } catch (error: any) {
      console.error('Error fetching stats:', error);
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

  const handleViewDetails = (review: Review) => {
    setSelectedReview(review);
    setResponseText(review.recyclerResponse || '');
    setShowModal(true);
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setSelectedReview(null);
    setResponseText('');
  };

  const handleSubmitResponse = async () => {
    if (!selectedReview || !responseText.trim()) return;
    
    setIsSubmitting(true);
    try {
      await recyclerAPI.reviews.respond(selectedReview._id, responseText);
      await fetchReviews();
      handleCloseModal();
      alert('Response submitted successfully!');
    } catch (error: any) {
      console.error('Error submitting response:', error);
      alert('Failed to submit response: ' + error.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const formatDate = (date: string) =>
    new Date(date).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });

  const filteredReviews = reviews.filter(review => {
    const customerName = review.customerName || review.orderId?.customerName || '';
    const orderNumber = review.orderId?.orderNumber || '';
    const comment = review.comment || '';
    
    const matchesSearch = 
      customerName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      orderNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      comment.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesRating = filterRating === 'all' || 
      (filterRating === '5' && review.rating === 5) ||
      (filterRating === '4+' && review.rating >= 4) ||
      (filterRating === '3+' && review.rating >= 3);

    return matchesSearch && matchesRating;
  });

  const totalReviews = stats?.totalReviews || reviews.length;
  const avgRating = stats?.averageRating || (reviews.length > 0 ? reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length : 0);

  return (
    <div className="min-h-screen bg-night-950 flex">
      <RecyclerSidebar />
      <div className="flex min-w-0 flex-1 flex-col">
        <PanelHeader title="Reviews" onLogout={handleLogout} />

        {/* Main Content */}
        <main className="flex-1 px-4 py-6 md:p-8">
          <div className="max-w-4xl">
            {isLoading && <p className="py-16 text-center text-night-400">Loading reviews…</p>}

            {error && !isLoading && (
              <div role="alert" className="py-16 text-center">
                <p className="text-red-300">{error}</p>
                <button type="button" onClick={() => { fetchReviews(); fetchStats(); }} className="btn-outline mt-5">
                  Try again
                </button>
              </div>
            )}

            {!isLoading && !error && (
              <>
                <PanelStats
                  items={[
                    { label: 'Reviews', value: totalReviews },
                    { label: 'Average rating', value: avgRating.toFixed(1) },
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
                  </select>
                </div>

                {filteredReviews.length === 0 ? (
                  <p className="py-16 text-center text-night-400">
                    {searchQuery || filterRating !== 'all' ? 'No reviews found.' : 'No reviews yet.'}
                  </p>
                ) : (
                  <ul className="mt-4 divide-y divide-white/[0.06]">
                    {filteredReviews.map((review) => (
                      <li key={review._id} className="py-6">
                        <div className="flex items-center gap-4">
                          <Stars rating={review.rating} />
                          <p className="text-sm text-night-400">
                            {review.customerName || review.orderId?.customerName || 'Anonymous'}, {formatDate(review.createdAt)}
                          </p>
                          {!review.recyclerResponse && (
                            <button type="button" onClick={() => handleViewDetails(review)} className="ml-auto text-sm text-brand hover:text-brand-200">
                              Reply
                            </button>
                          )}
                        </div>
                        <p className="mt-3 text-white">{review.comment}</p>
                        {review.recyclerResponse && (
                          <p className="mt-3 text-sm text-night-300">You replied: {review.recyclerResponse}</p>
                        )}
                      </li>
                    ))}
                  </ul>
                )}
              </>
            )}

            {showModal && selectedReview && (
              <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
                <div role="dialog" aria-modal="true" aria-labelledby="reply-title" className="w-full max-w-lg rounded-2xl border border-white/10 bg-night-900 p-6">
                  <h2 id="reply-title" className="font-display text-xl font-bold text-white">
                    Reply to {selectedReview.customerName || selectedReview.orderId?.customerName || 'customer'}
                  </h2>
                  <p className="mt-2 text-sm text-night-300">{selectedReview.comment}</p>
                  <textarea
                    value={responseText}
                    onChange={(e) => setResponseText(e.target.value)}
                    aria-label="Your reply"
                    className="field mt-5 resize-none"
                    rows={4}
                    autoFocus
                  />
                  <div className="mt-5 flex justify-end gap-3">
                    <button type="button" onClick={handleCloseModal} className="btn-outline !px-5 !py-2">Cancel</button>
                    <button
                      type="button"
                      onClick={handleSubmitResponse}
                      disabled={isSubmitting || !responseText.trim()}
                      className="btn-accent !px-5 !py-2"
                    >
                      {isSubmitting ? 'Sending…' : 'Send reply'}
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
};

export default RecyclerReviews;
