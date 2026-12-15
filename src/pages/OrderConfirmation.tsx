import { useState, useEffect } from 'react';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import Header from '../components/Header';
import Footer from '../components/Footer';
import { DeviceImage } from '../components/DeviceCard';
import { orderAPI } from '../services/api';

interface OrderResponse {
  success: boolean;
  message?: string;
  data?: any;
}

export default function OrderConfirmation() {
  const location = useLocation();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [orderData, setOrderData] = useState<any>(null);

  const { orderNumber, email } = location.state || {};

  useEffect(() => {
    const fetchOrderDetails = async () => {
      if (!orderNumber || !email) {
        console.warn('No order number or email found, redirecting to sell-your-phone');
        navigate('/sell-your-phone');
        return;
      }

      try {
        setLoading(true);
        setError(null);

        // Fetch order details from backend
        const response = await orderAPI.verifyOrder(orderNumber, email) as unknown as OrderResponse;

        if (response.success) {
          setOrderData(response.data);
        } else {
          setError(response.message || 'Failed to fetch order details');
        }
      } catch (err: any) {
        console.error('Error fetching order:', err);
        setError(err.response?.data?.message || 'Failed to load order details');
      } finally {
        setLoading(false);
      }
    };

    fetchOrderDetails();
  }, [orderNumber, email, navigate]);

  // Loading state
  if (loading) {
    return (
      <div className="min-h-screen bg-night-950">
        <Header />
        <main className="site-container py-16">
          <div className="flex min-h-[400px] items-center justify-center">
            <Loader2 className="h-8 w-8 animate-spin text-night-400" aria-label="Loading order" />
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  // Error state
  if (error || !orderData) {
    return (
      <div className="min-h-screen bg-night-950">
        <Header />
        <main className="site-container py-16">
          <h1 className="text-4xl font-bold tracking-tight text-white">Order not found</h1>
          <p className="mt-3 text-night-300">{error || 'We couldn’t load this order.'}</p>
          <Link to="/sell-your-phone" className="btn-accent mt-8">
            Sell your phone
          </Link>
        </main>
        <Footer />
      </div>
    );
  }

  // Extract data from backend response
  const device = orderData.deviceId;
  const recycler = orderData.recyclerId;
  const isSendPack = orderData.postageOption === 'send_pack';

  const steps = [
    isSendPack
      ? 'Pack your phone when our free kit arrives, in 2 to 3 days'
      : 'Print the free label we’ve emailed you and attach it to your parcel',
    'Drop it off at any Royal Mail point',
    'Get paid 1 to 3 days after it’s checked',
  ];

  return (
    <div className="min-h-screen bg-night-950">
      <Header />

      <main className="site-container grid gap-12 py-12 sm:py-20 lg:grid-cols-[1.4fr,1fr] lg:gap-20">
        <div>
          <h1 className="font-display text-4xl font-bold tracking-tight text-white sm:text-6xl">Order confirmed</h1>
          <p className="mt-4 text-lg text-night-300 [overflow-wrap:anywhere]">
            We’ve emailed the details to {orderData.customerEmail}.
          </p>

          <h2 className="mt-12 text-2xl font-bold text-white">What to do next</h2>
          <ol className="mt-6 space-y-5">
            {steps.map((step, index) => (
              <li key={step} className="flex items-baseline gap-5 text-lg text-night-100">
                <span className="font-display text-2xl font-bold text-brand">{index + 1}</span>
                {step}
              </li>
            ))}
          </ol>
        </div>

        <aside className="h-fit rounded-3xl border border-white/[0.07] bg-night-900 p-6 sm:p-8">
          <p className="select-all text-sm text-night-400 [overflow-wrap:anywhere]">Order {orderData.orderNumber}</p>
          <div className="mt-5 flex items-center gap-4">
            <div className="flex h-20 w-20 flex-shrink-0 items-center justify-center">
              <DeviceImage src={device?.image} alt="" className="h-full w-full object-contain" />
            </div>
            <div className="min-w-0">
              <p className="font-semibold leading-snug text-white">{device?.name || 'Your phone'}</p>
              <p className="mt-1 text-sm text-night-400">
                {[orderData.storage, orderData.deviceCondition, orderData.network].filter(Boolean).join(' · ')}
              </p>
            </div>
          </div>
          <div className="mt-6 border-t border-white/[0.08] pt-5">
            <p className="font-display text-4xl font-bold tracking-tight text-brand">
              £{Number(orderData.amount).toFixed(2)}
            </p>
            <p className="mt-1 text-sm text-night-300">from {recycler?.companyName || recycler?.name}</p>
          </div>
        </aside>
      </main>

      <Footer />
    </div>
  );
}
