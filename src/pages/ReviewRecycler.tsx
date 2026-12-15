import { useState, useEffect } from 'react';
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { Star, Send, ArrowLeft, CheckCircle2, Building2, Award, MessageSquare, Loader2, AlertCircle } from 'lucide-react';
import Header from '../components/Header';
import Footer from '../components/Footer';
import { customerAPI } from '../services/api';
import Seo from '../seo/Seo';

interface OrderData {
  orderNumber: string;
  recyclerId: {
    _id: string;
    name?: string;
    companyName?: string;
  };
  customerName: string;
  customerEmail: string;
  deviceId?: {
    name: string;
  };
  amount: number;
}

export default function ReviewRecycler() {
  const location = useLocation();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  
  const [orderData, setOrderData] = useState<OrderData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [rating, setRating] = useState<number>(0);
  const [hoverRating, setHoverRating] = useState<number>(0);
  const [review, setReview] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // Get params from URL or location state
  const orderNumberParam = searchParams.get('order');
  const emailParam = searchParams.get('email');
  const { recyclerName: stateRecyclerName, orderNumber: stateOrderNumber } = location.state || {};

  // Fetch order data on mount
  useEffect(() => {
    const fetchOrderData = async () => {
      // If coming from URL params, verify and fetch order
      if (orderNumberParam && emailParam) {
        try {
          setLoading(true);
          setError(null);
          
          // Check eligibility first
          const eligibilityResponse: any = await customerAPI.reviews.checkEligibility(
            orderNumberParam,
            emailParam
          );

          if (!eligibilityResponse.success || !eligibilityResponse.eligible) {
            setError(eligibilityResponse.message || 'This order is not eligible for review');
            setLoading(false);
            return;
          }

          // Verify and get order details
          const orderResponse: any = await customerAPI.orders.verifyOrder(
            orderNumberParam,
            emailParam
          );

          if (orderResponse.success && orderResponse.data) {
            setOrderData(orderResponse.data);
          } else {
            setError('Could not load order details');
          }
        } catch (err: any) {
          console.error('Error fetching order:', err);
          setError(err?.message || 'Failed to load order information');
        } finally {
          setLoading(false);
        }
      } else {
        // Using state from navigation
        setLoading(false);
      }
    };

    fetchOrderData();
  }, [orderNumberParam, emailParam]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (rating === 0) {
      alert('Please select a rating');
      return;
    }

    const orderNumber = orderData?.orderNumber || stateOrderNumber || orderNumberParam;
    const email = orderData?.customerEmail || emailParam;
    const customerName = orderData?.customerName;

    if (!orderNumber || !email) {
      alert('Missing order information');
      return;
    }
    
    setSubmitting(true);
    
    try {
      await customerAPI.reviews.submit({
        orderNumber,
        email,
        rating,
        comment: review,
        customerName,
      });
      
      setSubmitted(true);
      
      // Redirect after 3 seconds
      setTimeout(() => {
        navigate('/');
      }, 3000);
    } catch (error: any) {
      console.error('Submit review error:', error);
      alert(error?.message || 'Failed to submit review. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleStarClick = (value: number) => {
    setRating(value);
  };

  const getRatingText = (rating: number) => {
    if (rating === 0) return 'No rating yet';
    if (rating <= 1) return 'Poor';
    if (rating <= 2) return 'Fair';
    if (rating <= 3) return 'Good';
    if (rating <= 4) return 'Very Good';
    return 'Excellent';
  };

  const getRatingColor = (rating: number) => {
    if (rating <= 2) return 'text-red-600';
    if (rating <= 3) return 'text-ink-800';
    if (rating <= 4) return 'text-ink-1000';
    return 'text-brand-700';
  };

  const recyclerName = orderData?.recyclerId?.companyName || orderData?.recyclerId?.name || stateRecyclerName || 'GreenTech Recyclers';
  const orderNumber = orderData?.orderNumber || stateOrderNumber || orderNumberParam || 'RM1234';

  // Loading state
  if (loading) {
    return (
      <div className="min-h-screen bg-white">
        <Header />
        <main className="mx-auto w-full max-w-2xl px-4 py-16 sm:px-6 sm:py-20">
          <div className="card p-8 text-center sm:p-12">
            <Loader2 className="mx-auto mb-5 h-10 w-10 animate-spin text-ink-1000" />
            <h2 className="mb-2 text-2xl font-bold tracking-tight text-ink-1000">Loading Order Details...</h2>
            <p className="text-ink-600">Please wait while we verify your order</p>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div className="min-h-screen bg-white">
        <Header />
        <main className="mx-auto w-full max-w-2xl px-4 py-16 sm:px-6 sm:py-20">
          <div className="card p-8 text-center sm:p-12">
            <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-red-50">
              <AlertCircle className="h-10 w-10 text-red-600" />
            </div>
            <h2 className="mb-3 text-2xl font-bold tracking-tight text-ink-1000">Unable to Load Review</h2>
            <p className="mb-8 text-ink-600 sm:text-lg">{error}</p>
            <button onClick={() => navigate('/')} className="btn-accent px-8">
              Go to Homepage
            </button>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  if (submitted) {
    return (
      <div className="min-h-screen bg-white">
        <Header />
        <main className="mx-auto w-full max-w-2xl px-4 py-16 sm:px-6 sm:py-20">
          <div className="card p-8 text-center sm:p-12">
            <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-brand-100 sm:h-24 sm:w-24">
              <CheckCircle2 className="h-10 w-10 text-brand-700 sm:h-12 sm:w-12" />
            </div>
            <h1 className="mb-3 text-3xl font-bold tracking-tight text-ink-1000 sm:text-4xl">Thank You!</h1>
            <p className="mb-8 text-ink-600 sm:text-lg">Your review has been submitted successfully</p>
            <div className="card-muted p-6">
              <div className="mb-3 flex items-center justify-center gap-1.5">
                {[1, 2, 3, 4, 5].map((star) => (
                  <Star
                    key={star}
                    className={`h-7 w-7 ${
                      star <= rating ? 'fill-brand text-brand' : 'text-ink-300'
                    }`}
                  />
                ))}
              </div>
              <p className="text-2xl font-bold tracking-tight text-ink-1000">{rating.toFixed(1)} / 5.0</p>
              <p className="mt-1 text-sm text-ink-600">Rating for {recyclerName}</p>
            </div>
            <p className="mt-8 text-sm text-ink-500">Redirecting to homepage...</p>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  const ratingPercent = (rating / 5) * 100;

  return (
    <div className="min-h-screen bg-white">
      <Seo title="Leave a Review | Recycle My Device" description="Leave a Review" path="/review" noindex />
      <Header />

      <main className="mx-auto w-full max-w-2xl px-4 py-8 sm:px-6 sm:py-12">
        {/* Back Button */}
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="-ml-3 mb-6 inline-flex min-h-[40px] items-center gap-2 rounded-full px-3 text-sm font-semibold text-ink-600 transition-colors hover:bg-ink-100 hover:text-brand-700"
        >
          <ArrowLeft className="h-4 w-4" />
          Back
        </button>

        {/* Page heading */}
        <div className="mb-8 text-center">
          <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-brand-100">
            <Award className="h-8 w-8 text-ink-1000" />
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-ink-1000 sm:text-4xl">Rate Your Experience</h1>
          <p className="mt-3 text-ink-600 sm:text-lg">Help others by sharing your feedback</p>
        </div>

        {/* Main Card */}
        <div className="card overflow-hidden">
          {/* Recycler Info */}
          <div className="flex items-center gap-4 border-b border-ink-200 bg-ink-100 px-5 py-5 sm:px-8">
            <div className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-xl border border-ink-200 bg-white">
              <Building2 className="h-6 w-6 text-ink-1000" />
            </div>
            <div className="min-w-0">
              <p className="text-xs font-semibold uppercase tracking-wide text-ink-500">You're Rating</p>
              <h2 className="truncate text-lg font-bold text-ink-1000 sm:text-xl">{recyclerName}</h2>
              <p className="text-sm text-ink-600">
                Order <span className="font-mono">#{orderNumber}</span>
              </p>
            </div>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="p-5 sm:p-8">
            {/* Star Rating Section */}
            <div className="mb-8">
              <div className="mb-5 text-center">
                <p id="rating-label" className="text-lg font-bold text-ink-1000">
                  Rate the Service
                </p>
                <p className="mt-1 text-sm text-ink-500">Click on the stars or use the slider below</p>
              </div>

              {/* Stars Display */}
              <div
                role="group"
                aria-labelledby="rating-label"
                className="mb-6 flex items-center justify-center gap-1 sm:gap-2"
              >
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    aria-label={`${star} star${star > 1 ? 's' : ''}`}
                    onClick={() => handleStarClick(star)}
                    onMouseEnter={() => setHoverRating(star)}
                    onMouseLeave={() => setHoverRating(0)}
                    className="flex h-12 w-12 items-center justify-center rounded-full transition-transform duration-150 hover:scale-110 focus:outline-none focus-visible:ring-4 focus-visible:ring-brand-200 sm:h-14 sm:w-14"
                  >
                    <Star
                      className={`h-9 w-9 transition-colors duration-150 sm:h-11 sm:w-11 ${
                        star <= (hoverRating || rating)
                          ? 'fill-brand text-brand'
                          : 'text-ink-300'
                      }`}
                    />
                  </button>
                ))}
              </div>

              {/* Rating Slider for Decimal Values */}
              <div className="card-muted p-5">
                <div className="mb-4 flex items-center justify-between gap-4">
                  <label htmlFor="rating-slider" className="text-sm font-semibold text-ink-600">
                    Fine-tune your rating
                  </label>
                  <div className={`text-3xl font-bold tracking-tight ${getRatingColor(rating)}`}>
                    {rating > 0 ? rating.toFixed(1) : '0.0'}
                  </div>
                </div>
                <input
                  id="rating-slider"
                  type="range"
                  min="0"
                  max="5"
                  step="0.1"
                  value={rating}
                  onChange={(e) => setRating(parseFloat(e.target.value))}
                  className="h-3 w-full cursor-pointer appearance-none rounded-full accent-brand"
                  style={{
                    background: `linear-gradient(to right, #00bf63 0%, #00bf63 ${ratingPercent}%, #e5e7ea ${ratingPercent}%, #e5e7ea 100%)`,
                  }}
                />
                <div className="mt-3 flex justify-between text-xs font-medium text-ink-500">
                  <span>0.0</span>
                  <span>1.0</span>
                  <span>2.0</span>
                  <span>3.0</span>
                  <span>4.0</span>
                  <span>5.0</span>
                </div>
              </div>

              {/* Rating Text */}
              {rating > 0 && (
                <div className="mt-5 text-center">
                  <span className="inline-flex items-center gap-2 rounded-full border border-ink-200 bg-white px-5 py-2">
                    <span className="text-sm font-semibold text-ink-600">Your Rating:</span>
                    <span className={`text-base font-bold ${getRatingColor(rating)}`}>
                      {getRatingText(rating)}
                    </span>
                  </span>
                </div>
              )}
            </div>

            {/* Review Text Section */}
            <div className="mb-8">
              <label htmlFor="review-text" className="field-label flex flex-wrap items-center gap-x-2">
                <MessageSquare className="h-4 w-4 text-ink-1000" />
                Write Your Review
                <span className="font-normal text-ink-500">(Optional)</span>
              </label>
              <textarea
                id="review-text"
                value={review}
                onChange={(e) => setReview(e.target.value)}
                rows={6}
                placeholder="Share your experience with this recycler. What did you like? What could be improved?"
                className="field resize-none"
              />
              <p className="mt-2 text-right text-xs text-ink-500">{review.length} characters</p>
            </div>

            {/* Submit Button */}
            <div className="flex flex-col-reverse gap-3 sm:flex-row">
              <button type="button" onClick={() => navigate(-1)} className="btn-outline flex-1">
                Skip for Now
              </button>
              <button type="submit" disabled={rating === 0 || submitting} className="btn-accent flex-1">
                {submitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Submitting...
                  </>
                ) : (
                  <>
                    <Send className="h-4 w-4" />
                    Submit Review
                  </>
                )}
              </button>
            </div>

            {rating === 0 && (
              <p className="mt-4 text-center text-sm font-medium text-red-600">
                Please select a rating before submitting
              </p>
            )}
          </form>
        </div>

        {/* Info Card */}
        <div className="card-muted mt-8 p-5 sm:p-6">
          <div className="flex items-start gap-4">
            <div className="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-full bg-white">
              <MessageSquare className="h-5 w-5 text-ink-1000" />
            </div>
            <div className="min-w-0">
              <h3 className="mb-3 font-bold text-ink-1000">Why Your Review Matters</h3>
              <ul className="space-y-2 text-sm text-ink-600">
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 flex-shrink-0 text-brand-700" />
                  <span>Helps other customers make informed decisions</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 flex-shrink-0 text-brand-700" />
                  <span>Encourages recyclers to maintain high quality service</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 flex-shrink-0 text-brand-700" />
                  <span>Your honest feedback improves the recycling experience for everyone</span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
