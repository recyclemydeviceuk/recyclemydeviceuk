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
    if (rating >= 3.5) return 'text-yellow-400';
    return 'text-red-400';
  };

  const getSentimentBadge = (sentiment: string) => {
    switch (sentiment) {
      case 'positive':
        return 'bg-brand/15 text-brand border-brand/25';
      case 'neutral':
        return 'bg-white/[0.05] text-night-200 border-white/[0.08]';
      case 'negative':
        return 'bg-red-500/15 text-red-300 border-red-500/25';
      default:
        return 'bg-white/[0.05] text-night-200 border-white/[0.08]';
    }
  };

  return (
    <div className="min-h-screen bg-night-950 flex">
      <RecyclerSidebar />
      <div className="flex-1 flex flex-col">
        {/* Header */}
        <header className="sticky top-0 z-30 border-b border-white/[0.06] bg-night-950/75 backdrop-blur-xl">
          <div className="px-8 py-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-6">
                <div className="relative">
                  <div className="w-16 h-16 bg-brand/10 ring-1 ring-inset ring-brand/20 rounded-2xl flex items-center justify-center shadow-lg transform hover:scale-105 transition-transform">
                    <Star className="w-8 h-8 text-brand fill-white" />
                  </div>
                </div>
                <div>
                  <h1 className="text-3xl font-bold bg-gradient-to-r from-white to-brand bg-clip-text text-transparent">Customer Reviews</h1>
                  <p className="text-sm text-night-300 mt-1.5 flex items-center gap-2">
                    <span className="w-2 h-2 bg-brand rounded-full animate-pulse"></span>
                    Reviews from your customers
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <button className="p-3 bg-night-900 hover:bg-white/[0.04] rounded-xl border border-white/[0.08] hover:border-white/20 transition-all shadow-sm hover:shadow-md">
                  <Search className="w-5 h-5 text-night-300" />
                </button>
                <button
                  onClick={handleLogout}
                  className="border border-white/10 bg-white/[0.03] text-night-200 hover:border-red-500/40 hover:bg-red-500/10 hover:text-red-300 flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-medium transition-all duration-200"
                >
                  <LogOut className="w-4 h-4" />
                  <span className="font-semibold text-sm">Logout</span>
                </button>
              </div>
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
                  <p className="text-night-300 font-semibold">Loading reviews...</p>
                </div>
              </div>
            )}

            {/* Error State */}
            {error && !isLoading && (
              <div className="bg-gradient-to-r from-red-500/10 to-red-500/5 border border-red-500/25 rounded-2xl p-6">
                <div className="flex items-center gap-3">
                  <AlertCircle className="w-6 h-6 text-red-400" />
                  <div>
                    <h3 className="font-bold text-red-200">Error Loading Reviews</h3>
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
              <div className="bg-gradient-to-br from-brand/[0.16] via-night-900 to-night-900 border border-brand/20 rounded-3xl p-6 shadow-xl hover:shadow-2xl transition-all transform hover:-translate-y-1">
                <div className="w-12 h-12 bg-white/20 backdrop-blur-sm rounded-xl flex items-center justify-center mb-4">
                  <MessageSquare className="w-6 h-6 text-white" />
                </div>
                <p className="text-sm text-blue-200 font-semibold mb-2">Total Reviews</p>
                <p className="text-4xl font-bold text-white">{totalReviews}</p>
              </div>

              <div className="bg-gradient-to-br from-yellow-500/[0.18] to-yellow-500/[0.04] border border-yellow-500/25 rounded-3xl p-6 shadow-xl hover:shadow-2xl transition-all transform hover:-translate-y-1">
                <div className="w-12 h-12 bg-white/20 backdrop-blur-sm rounded-xl flex items-center justify-center mb-4">
                  <Star className="w-6 h-6 text-white fill-white" />
                </div>
                <p className="text-sm text-yellow-100 font-semibold mb-2">Average Rating</p>
                <p className="text-4xl font-bold text-white">{avgRating.toFixed(1)}</p>
              </div>

              <div className="bg-gradient-to-br from-brand/[0.16] via-night-900 to-night-900 border border-brand/20 rounded-3xl p-6 shadow-xl hover:shadow-2xl transition-all transform hover:-translate-y-1">
                <div className="w-12 h-12 bg-white/20 backdrop-blur-sm rounded-xl flex items-center justify-center mb-4">
                  <TrendingUp className="w-6 h-6 text-white" />
                </div>
                <p className="text-sm text-brand-200 font-semibold mb-2">Positive Reviews</p>
                <p className="text-4xl font-bold text-white">{positivePercentage}%</p>
              </div>

              <div className="bg-gradient-to-br from-brand/[0.16] via-night-900 to-night-900 border border-brand/20 rounded-3xl p-6 shadow-xl hover:shadow-2xl transition-all transform hover:-translate-y-1">
                <div className="w-12 h-12 bg-white/20 backdrop-blur-sm rounded-xl flex items-center justify-center mb-4">
                  <Award className="w-6 h-6 text-white" />
                </div>
                <p className="text-sm text-purple-200 font-semibold mb-2">Excellent (5★)</p>
                <p className="text-4xl font-bold text-white">{excellentReviews}</p>
              </div>
            </div>

            {/* Info Banner */}
            <div className="bg-gradient-to-r from-blue-500/10 to-indigo-500/5 rounded-2xl p-6 border border-blue-400/25 mb-8">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 bg-brand/15 rounded-xl flex items-center justify-center flex-shrink-0">
                  <MessageSquare className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-night-50 mb-2">Approved Reviews Only</h3>
                  <p className="text-sm text-night-300 leading-relaxed">
                    You are viewing reviews that have been approved by admin and are visible to customers. 
                    Keep providing excellent service to maintain your high ratings!
                  </p>
                </div>
              </div>
            </div>

            {/* Search & Filters */}
            <div className="bg-night-900 rounded-2xl shadow-lg border border-white/[0.08] p-5 mb-6">
              <div className="flex flex-col md:flex-row gap-4">
                <div className="relative flex-1">
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-night-500" />
                  <input
                    type="text"
                    placeholder="Search by customer name, order number, or review..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-12 pr-4 py-3.5 bg-white/[0.03] border border-white/[0.08] rounded-xl focus:outline-none focus:ring-2 focus:ring-brand/40 focus:border-brand/60 transition-all text-sm"
                  />
                </div>
                <div className="relative">
                  <Filter className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-night-500" />
                  <select
                    value={filterRating}
                    onChange={(e) => setFilterRating(e.target.value)}
                    className="pl-10 pr-8 py-3.5 bg-white/[0.03] border border-white/[0.08] rounded-xl focus:outline-none focus:ring-2 focus:ring-brand/40 focus:border-brand/60 transition-all text-sm cursor-pointer appearance-none"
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
                  className="bg-night-900 rounded-3xl border border-white/[0.08] hover:border-brand/50 transition-all shadow-lg hover:shadow-2xl overflow-hidden cursor-pointer"
                >
                  <div className="p-8">
                    {/* Header */}
                    <div className="flex items-start justify-between mb-5">
                      <div className="flex items-center gap-4">
                        <div className="w-14 h-14 bg-gradient-to-br from-white/[0.05] to-white/[0.04] rounded-2xl flex items-center justify-center shadow-md">
                          <User className="w-7 h-7 text-night-300" />
                        </div>
                        <div>
                          <h3 className="text-xl font-bold text-night-50">{customerName}</h3>
                          <div className="flex items-center gap-2 mt-1">
                            <Calendar className="w-4 h-4 text-night-500" />
                            <span className="text-sm text-night-300">
                              {new Date(review.createdAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}
                            </span>
                          </div>
                        </div>
                      </div>
                      <span className={`px-4 py-2 rounded-full text-xs font-bold border ${getSentimentBadge(sentiment)}`}>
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
                                ? 'fill-yellow-400 text-yellow-300'
                                : 'text-night-600'
                            }`}
                          />
                        ))}
                      </div>
                      <span className={`text-2xl font-bold ${getRatingColor(review.rating)}`}>
                        {review.rating.toFixed(1)}
                      </span>
                    </div>

                    {/* Review Text */}
                    <div className="bg-gradient-to-br from-white/[0.05] to-white/[0.02] rounded-2xl p-6 mb-5 border border-white/[0.08]">
                      <p className="text-night-200 leading-relaxed text-base italic">"{review.comment}"</p>
                    </div>

                    {/* Recycler Response */}
                    {review.recyclerResponse && (
                      <div className="bg-gradient-to-br from-brand/10 to-brand/5 rounded-2xl p-6 mb-5 border border-brand/25">
                        <div className="flex items-center gap-2 mb-3">
                          <div className="w-8 h-8 bg-brand/15 rounded-lg flex items-center justify-center">
                            <Star className="w-4 h-4 text-white fill-white" />
                          </div>
                          <span className="text-sm font-bold text-brand">Your Response</span>
                        </div>
                        <p className="text-night-200 leading-relaxed text-base">{review.recyclerResponse}</p>
                        <p className="text-xs text-night-400 mt-2">
                          Responded on {new Date(review.respondedAt!).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}
                        </p>
                      </div>
                    )}

                    {/* Footer */}
                    <div className="flex items-center justify-between pt-5 border-t border-white/[0.08]">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-semibold text-night-300">Order Number:</span>
                        <span className="text-sm text-brand font-bold bg-brand/10 px-3 py-1.5 rounded-lg border border-brand/25">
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
              <div className="bg-night-900 rounded-3xl border border-white/[0.08] p-16 text-center shadow-lg">
                <div className="w-20 h-20 bg-white/[0.05] rounded-full flex items-center justify-center mx-auto mb-6">
                  <MessageSquare className="w-10 h-10 text-night-500" />
                </div>
                <h3 className="text-2xl font-bold text-night-50 mb-3">No reviews found</h3>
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
              <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
                <div className="bg-night-900 rounded-3xl shadow-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto">
                  <div className="sticky top-0 bg-gradient-to-r from-brand to-brand-400 text-night-950 p-6 rounded-t-3xl">
                    <div className="flex items-center justify-between">
                      <h2 className="text-2xl font-bold">Review Details</h2>
                      <button
                        onClick={handleCloseModal}
                        className="w-10 h-10 bg-white/20 hover:bg-white/30 rounded-full flex items-center justify-center transition-all"
                      >
                        <span className="text-2xl">×</span>
                      </button>
                    </div>
                  </div>

                  <div className="p-8">
                    {/* Customer Info */}
                    <div className="mb-6">
                      <h3 className="text-lg font-bold text-night-50 mb-3">Customer Information</h3>
                      <div className="bg-white/[0.03] rounded-2xl p-4 space-y-2">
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
                          <span className="text-brand font-bold">{selectedReview.orderId?.orderNumber || 'N/A'}</span>
                        </div>
                      </div>
                    </div>

                    {/* Rating */}
                    <div className="mb-6">
                      <h3 className="text-lg font-bold text-night-50 mb-3">Rating</h3>
                      <div className="flex items-center gap-3">
                        <div className="flex items-center gap-1">
                          {[1, 2, 3, 4, 5].map((star) => (
                            <Star
                              key={star}
                              className={`w-8 h-8 ${
                                star <= selectedReview.rating
                                  ? 'fill-yellow-400 text-yellow-300'
                                  : 'text-night-600'
                              }`}
                            />
                          ))}
                        </div>
                        <span className={`text-3xl font-bold ${getRatingColor(selectedReview.rating)}`}>
                          {selectedReview.rating.toFixed(1)}
                        </span>
                      </div>
                    </div>

                    {/* Review Comment */}
                    <div className="mb-6">
                      <h3 className="text-lg font-bold text-night-50 mb-3">Customer Review</h3>
                      <div className="bg-gradient-to-br from-white/[0.05] to-white/[0.02] rounded-2xl p-6 border border-white/[0.08]">
                        <p className="text-night-200 leading-relaxed text-lg italic">"{selectedReview.comment}"</p>
                      </div>
                    </div>

                    {/* Your Response Section */}
                    <div className="mb-6">
                      <h3 className="text-lg font-bold text-night-50 mb-3">Your Response</h3>
                      {selectedReview.recyclerResponse ? (
                        <div className="bg-gradient-to-br from-brand/10 to-brand/5 rounded-2xl p-6 border border-brand/25">
                          <div className="flex items-center gap-2 mb-3">
                            <div className="w-8 h-8 bg-brand/15 rounded-lg flex items-center justify-center">
                              <Star className="w-4 h-4 text-white fill-white" />
                            </div>
                            <span className="text-sm font-bold text-brand">Your Response</span>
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
                            className="w-full px-4 py-3 border border-white/[0.08] rounded-2xl focus:outline-none focus:ring-2 focus:ring-brand/40 focus:border-brand/60 transition-all resize-none"
                            rows={4}
                          />
                          <button
                            onClick={handleSubmitResponse}
                            disabled={isSubmitting || !responseText.trim()}
                            className="mt-3 px-6 py-3 bg-gradient-to-r from-brand to-brand-400 hover:from-brand hover:to-brand-400 text-night-950 rounded-xl font-bold transition-all disabled:opacity-50 disabled:cursor-not-allowed"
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
