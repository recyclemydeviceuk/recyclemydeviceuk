import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { recyclerAuthService } from '../../services/recyclerAuth';
import { recyclerAPI } from '../../services/api';
import { 
  LogOut, 
  Search, 
  Star, 
  Filter,
  Calendar,
  User,
  MessageSquare,
  TrendingUp,
  Award,
  AlertCircle
} from 'lucide-react';
import RecyclerSidebar from '../../components/RecyclerSidebar';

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

  const getSentiment = (rating: number): 'positive' | 'neutral' | 'negative' => {
    if (rating >= 4) return 'positive';
    if (rating >= 3) return 'neutral';
    return 'negative';
  };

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
  const positiveReviews = reviews.filter(r => getSentiment(r.rating) === 'positive').length;
  const positivePercentage = totalReviews > 0 ? ((positiveReviews / totalReviews) * 100).toFixed(0) : '0';
  const excellentReviews = reviews.filter(r => r.rating === 5).length;

  const getRatingColor = (rating: number) => {
    if (rating >= 4.5) return 'text-brand';
    if (rating >= 3.5) return 'text-amber-400';
    return 'text-red-400';
  };

  const getSentimentBadge = (sentiment: string) => {
    switch (sentiment) {
      case 'positive':
        return 'bg-brand/15 text-brand border-brand/25';
      case 'neutral':
        return 'bg-night-850 text-night-200 border-night-800';
      case 'negative':
        return 'bg-red-500/15 text-red-300 border-red-500/25';
      default:
        return 'bg-night-850 text-night-200 border-night-800';
    }
  };

  return (
    <div className="min-h-screen bg-night-950 lg:flex">
      <RecyclerSidebar />
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Header */}
        <header className="z-30 lg:sticky lg:top-0 border-b border-night-800 bg-night-950">
          <div className="flex h-[76px] flex-col justify-center px-4 lg:px-8">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-6">
                <div>
                  <h1 className="text-xl font-semibold text-white">Customer Reviews</h1>
                  <p className="mt-0.5 text-sm text-night-400">
                    Reviews from your customers
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <button
                  onClick={handleLogout}
                  className="btn-outline px-4 py-2"
                >
                  <LogOut className="w-4 h-4" />
                  <span className="font-semibold text-sm">Logout</span>
                </button>
              </div>
            </div>
          </div>
        </header>

        {/* Main Content */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          <div className="max-w-7xl mx-auto">
            {/* Loading State */}
            {isLoading && (
              <div className="flex items-center justify-center py-20">
                <div className="flex flex-col items-center gap-4">
                  <div className="w-8 h-8 border-2 border-brand border-t-transparent rounded-full animate-spin"></div>
                  <p className="text-night-300 font-semibold">Loading reviews...</p>
                </div>
              </div>
            )}

            {/* Error State */}
            {error && !isLoading && (
              <div className="bg-red-500/10 border border-red-500/25 rounded-xl p-6">
                <div className="flex items-center gap-3">
                  <AlertCircle className="w-6 h-6 text-red-400" />
                  <div>
                    <h3 className="font-semibold text-red-200">Error Loading Reviews</h3>
                    <p className="text-sm text-red-300 mt-1">{error}</p>
                  </div>
                </div>
                <button
                  onClick={() => { fetchReviews(); fetchStats(); }}
                  className="mt-4 px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg font-semibold text-sm transition-colors"
                >
                  Try Again
                </button>
              </div>
            )}

            {!isLoading && !error && (
            <>
            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
              <div className="bg-night-900 border border-night-800 rounded-xl p-6 transition-colors">
                <MessageSquare className="w-5 h-5 text-night-400 block mb-4" />
                <p className="text-sm text-night-200 font-semibold mb-2">Total Reviews</p>
                <p className="text-4xl font-semibold text-white">{totalReviews}</p>
              </div>

              <div className="bg-night-900 border border-night-800 rounded-xl p-6 transition-colors">
                <Star className="w-5 h-5 text-night-400 block mb-4" />
                <p className="text-sm text-amber-100 font-semibold mb-2">Average Rating</p>
                <p className="text-4xl font-semibold text-white">{avgRating.toFixed(1)}</p>
              </div>

              <div className="bg-night-900 border border-night-800 rounded-xl p-6 transition-colors">
                <TrendingUp className="w-5 h-5 text-night-400 block mb-4" />
                <p className="text-sm text-brand-200 font-semibold mb-2">Positive Reviews</p>
                <p className="text-4xl font-semibold text-white">{positivePercentage}%</p>
              </div>

              <div className="bg-night-900 border border-night-800 rounded-xl p-6 transition-colors">
                <Award className="w-5 h-5 text-night-400 block mb-4" />
                <p className="text-sm text-night-200 font-semibold mb-2">Excellent (5★)</p>
                <p className="text-4xl font-semibold text-white">{excellentReviews}</p>
              </div>
            </div>

            {/* Info Banner */}
            <div className="bg-night-900 rounded-xl p-6 border border-night-700 mb-8">
              <div className="flex items-start gap-4">
                <MessageSquare className="w-5 h-5 text-night-400 flex-shrink-0" />
                <div>
                  <h3 className="text-lg font-semibold text-night-50 mb-2">Approved Reviews Only</h3>
                  <p className="text-sm text-night-300 leading-relaxed">
                    You are viewing reviews that have been approved by admin and are visible to customers. 
                    Keep providing excellent service to maintain your high ratings!
                  </p>
                </div>
              </div>
            </div>

            {/* Search & Filters */}
            <div className="bg-night-900 rounded-xl border border-night-800 p-5 mb-6">
              <div className="flex flex-col md:flex-row gap-4">
                <div className="relative flex-1">
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-night-500" />
                  <input
                    type="text"
                    placeholder="Search by customer name, order number, or review..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-11 pr-4 py-3.5 bg-night-850 border border-night-800 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand/40 focus:border-brand/60 transition-colors text-sm"
                  />
                </div>
                <div className="relative">
                  <Filter className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-night-500" />
                  <select
                    value={filterRating}
                    onChange={(e) => setFilterRating(e.target.value)}
                    className="pl-10 pr-8 py-3.5 bg-night-850 border border-night-800 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand/40 focus:border-brand/60 transition-colors text-sm cursor-pointer appearance-none"
                  >
                    <option value="all">All Ratings</option>
                    <option value="5">5 Stars</option>
                    <option value="4+">4+ Stars</option>
                    <option value="3+">3+ Stars</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Reviews List */}
            {!isLoading && !error && (
            <div className="space-y-5">
              {filteredReviews.map((review) => {
                const customerName = review.customerName || review.orderId?.customerName || 'Anonymous';
                const orderNumber = review.orderId?.orderNumber || 'N/A';
                const sentiment = getSentiment(review.rating);
                return (
                <div
                  key={review._id}
                  onClick={() => handleViewDetails(review)}
                  className="bg-night-900 rounded-xl border border-night-800 hover:border-night-600 transition-colors overflow-hidden cursor-pointer"
                >
                  <div className="p-8">
                    {/* Header */}
                    <div className="flex items-start justify-between mb-5">
                      <div className="flex items-center gap-4">
                        <User className="w-5 h-5 text-night-400" />
                        <div>
                          <h3 className="text-xl font-semibold text-night-50">{customerName}</h3>
                          <div className="flex items-center gap-2 mt-1">
                            <Calendar className="w-4 h-4 text-night-500" />
                            <span className="text-sm text-night-300">
                              {new Date(review.createdAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}
                            </span>
                          </div>
                        </div>
                      </div>
                      <span className={`px-4 py-2 rounded-full text-xs font-semibold border ${getSentimentBadge(sentiment)}`}>
                        {sentiment.charAt(0).toUpperCase() + sentiment.slice(1)}
                      </span>
                    </div>

                    {/* Rating */}
                    <div className="flex items-center gap-3 mb-5">
                      <div className="flex items-center gap-1">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <Star
                            key={star}
                            className={`w-6 h-6 ${
                              star <= review.rating
                                ? 'fill-amber-400 text-amber-300'
                                : 'text-night-400'
                            }`}
                          />
                        ))}
                      </div>
                      <span className={`text-2xl font-semibold ${getRatingColor(review.rating)}`}>
                        {review.rating.toFixed(1)}
                      </span>
                    </div>

                    {/* Review Text */}
                    <div className="bg-night-900 rounded-xl p-6 mb-5 border border-night-800">
                      <p className="text-night-200 leading-relaxed text-base italic">"{review.comment}"</p>
                    </div>

                    {/* Recycler Response */}
                    {review.recyclerResponse && (
                      <div className="bg-night-850 rounded-xl p-6 mb-5 border border-night-800">
                        <div className="flex items-center gap-2 mb-3">
                          <div className="w-8 h-8 bg-night-800 rounded-lg flex items-center justify-center">
                            <Star className="w-4 h-4 text-night-200 fill-white" />
                          </div>
                          <span className="text-sm font-semibold text-brand">Your Response</span>
                        </div>
                        <p className="text-night-200 leading-relaxed text-base">{review.recyclerResponse}</p>
                        <p className="text-xs text-night-400 mt-2">
                          Responded on {new Date(review.respondedAt!).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}
                        </p>
                      </div>
                    )}

                    {/* Footer */}
                    <div className="flex items-center justify-between pt-5 border-t border-night-800">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-semibold text-night-300">Order Number:</span>
                        <span className="text-sm text-night-50 font-semibold bg-night-850 px-3 py-1.5 rounded-lg border border-night-700">
                          {orderNumber}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
                );
              })}
            </div>
            )}

            {/* Empty State */}
            {!isLoading && !error && filteredReviews.length === 0 && (
              <div className="bg-night-900 rounded-xl border border-night-800 p-16 text-center">
                <MessageSquare className="w-8 h-8 text-night-400 block mx-auto mb-6" />
                <h3 className="text-xl font-semibold text-night-50 mb-3">No reviews found</h3>
                <p className="text-night-400 text-lg">
                  {searchQuery || filterRating !== 'all' 
                    ? 'Try adjusting your search or filter criteria'
                    : 'No approved reviews yet. Keep providing excellent service!'}
                </p>
              </div>
            )}
            </>
            )}

            {/* Review Details Modal */}
            {showModal && selectedReview && (
              <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
                <div className="bg-night-900 rounded-xl max-w-3xl w-full max-h-[90vh] overflow-y-auto">
                  <div className="sticky top-0 bg-brand text-night-950 p-6 rounded-t-xl">
                    <div className="flex items-center justify-between">
                      <h2 className="text-xl font-semibold">Review Details</h2>
                      <button
                        onClick={handleCloseModal}
                        className="w-10 h-10 bg-night-800 hover:bg-white/30 rounded-full flex items-center justify-center transition-colors"
                      >
                        <span className="text-2xl">×</span>
                      </button>
                    </div>
                  </div>

                  <div className="p-8">
                    {/* Customer Info */}
                    <div className="mb-6">
                      <h3 className="text-lg font-semibold text-night-50 mb-3">Customer Information</h3>
                      <div className="bg-night-850 rounded-xl p-4 space-y-2">
                        <div className="flex items-center gap-2">
                          <User className="w-4 h-4 text-night-400" />
                          <span className="text-night-200 font-medium">{selectedReview.customerName || selectedReview.orderId?.customerName}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Calendar className="w-4 h-4 text-night-400" />
                          <span className="text-night-300 text-sm">{new Date(selectedReview.createdAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-night-300 text-sm font-semibold">Order:</span>
                          <span className="text-brand font-semibold">{selectedReview.orderId?.orderNumber || 'N/A'}</span>
                        </div>
                      </div>
                    </div>

                    {/* Rating */}
                    <div className="mb-6">
                      <h3 className="text-lg font-semibold text-night-50 mb-3">Rating</h3>
                      <div className="flex items-center gap-3">
                        <div className="flex items-center gap-1">
                          {[1, 2, 3, 4, 5].map((star) => (
                            <Star
                              key={star}
                              className={`w-8 h-8 ${
                                star <= selectedReview.rating
                                  ? 'fill-amber-400 text-amber-300'
                                  : 'text-night-400'
                              }`}
                            />
                          ))}
                        </div>
                        <span className={`text-3xl font-semibold ${getRatingColor(selectedReview.rating)}`}>
                          {selectedReview.rating.toFixed(1)}
                        </span>
                      </div>
                    </div>

                    {/* Review Comment */}
                    <div className="mb-6">
                      <h3 className="text-lg font-semibold text-night-50 mb-3">Customer Review</h3>
                      <div className="bg-night-900 rounded-xl p-6 border border-night-800">
                        <p className="text-night-200 leading-relaxed text-lg italic">"{selectedReview.comment}"</p>
                      </div>
                    </div>

                    {/* Your Response Section */}
                    <div className="mb-6">
                      <h3 className="text-lg font-semibold text-night-50 mb-3">Your Response</h3>
                      {selectedReview.recyclerResponse ? (
                        <div className="bg-night-850 rounded-xl p-6 border border-night-800">
                          <div className="flex items-center gap-2 mb-3">
                            <div className="w-8 h-8 bg-night-800 rounded-lg flex items-center justify-center">
                              <Star className="w-4 h-4 text-night-200 fill-white" />
                            </div>
                            <span className="text-sm font-semibold text-brand">Your Response</span>
                          </div>
                          <p className="text-night-200 leading-relaxed mb-2">{selectedReview.recyclerResponse}</p>
                          <p className="text-xs text-night-400">
                            Responded on {new Date(selectedReview.respondedAt!).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}
                          </p>
                        </div>
                      ) : (
                        <div>
                          <textarea
                            value={responseText}
                            onChange={(e) => setResponseText(e.target.value)}
                            placeholder="Write your response to this review..."
                            className="w-full px-4 py-3 border border-night-800 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand/40 focus:border-brand/60 transition-colors resize-none"
                            rows={4}
                          />
                          <button
                            onClick={handleSubmitResponse}
                            disabled={isSubmitting || !responseText.trim()}
                            className="mt-3 px-6 py-3 bg-brand hover:bg-brand-200 text-night-950 rounded-lg font-semibold transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                          >
                            {isSubmitting ? 'Submitting...' : 'Submit Response'}
                          </button>
                        </div>
                      )}
                    </div>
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
