import { useState, useEffect } from 'react';
import type { ReactNode } from 'react';
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { Star, Loader2 } from 'lucide-react';
import Header from '../components/Header';
import Footer from '../components/Footer';
import { customerAPI } from '../services/api';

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

  const recyclerName =
    orderData?.recyclerId?.companyName || orderData?.recyclerId?.name || stateRecyclerName || 'your recycler';

  const frame = (content: ReactNode) => (
    <div className="min-h-screen bg-night-950">
      <Header />
      <main className="site-container py-12 sm:py-20">
        <div className="max-w-xl">{content}</div>
      </main>
      <Footer />
    </div>
  );

  if (loading) {
    return frame(<Loader2 className="h-8 w-8 animate-spin text-night-400" aria-label="Loading order" />);
  }

  if (error) {
    return frame(
      <>
        <h1 className="text-4xl font-bold tracking-tight text-white">We couldn’t open this review</h1>
        <p className="mt-3 text-night-300">{error}</p>
        <button type="button" onClick={() => navigate('/')} className="btn-accent mt-8">
          Go to home page
        </button>
      </>,
    );
  }

  if (submitted) {
    return frame(
      <>
        <h1 className="text-4xl font-bold tracking-tight text-white sm:text-5xl">Thank you</h1>
        <p className="mt-3 text-lg text-night-300">Your review of {recyclerName} has been sent.</p>
      </>,
    );
  }

  return frame(
    <form onSubmit={handleSubmit}>
      <h1 id="rating-label" className="text-4xl font-bold tracking-tight text-white sm:text-5xl">
        How was {recyclerName}?
      </h1>

      <div role="group" aria-labelledby="rating-label" className="-ml-2 mt-8 flex gap-1">
        {[1, 2, 3, 4, 5].map((star) => (
          <button
            key={star}
            type="button"
            aria-label={`${star} star${star > 1 ? 's' : ''}`}
            aria-pressed={rating === star}
            onClick={() => handleStarClick(star)}
            onMouseEnter={() => setHoverRating(star)}
            onMouseLeave={() => setHoverRating(0)}
            className="flex h-14 w-14 items-center justify-center rounded-full focus:outline-none focus-visible:ring-4 focus-visible:ring-brand/30"
          >
            <Star
              className={`h-10 w-10 transition-colors ${
                star <= (hoverRating || rating) ? 'fill-brand text-brand' : 'text-night-600'
              }`}
            />
          </button>
        ))}
      </div>

      <label htmlFor="review-text" className="field-label mt-8">
        Your review (optional)
      </label>
      <textarea
        id="review-text"
        value={review}
        onChange={(e) => setReview(e.target.value)}
        rows={5}
        className="field resize-none"
      />

      <button type="submit" disabled={rating === 0 || submitting} className="btn-accent mt-6 h-12 px-8">
        {submitting ? <Loader2 className="h-5 w-5 animate-spin" aria-label="Sending" /> : 'Send review'}
      </button>
    </form>,
  );
}
