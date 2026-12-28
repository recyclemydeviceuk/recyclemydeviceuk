import { useState, useEffect } from 'react';
import type { ReactNode } from 'react';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import { Check, Mail, Loader2, AlertCircle, Package, Printer, ArrowRight } from 'lucide-react';
import Header from '../components/Header';
import Footer from '../components/Footer';
import PostageNotes from '../components/PostageNotes';
import { devicePicture, onDeviceImageError } from '../data/deviceImages';
import { POSTAGE } from '../data/postage';
import { orderAPI } from '../services/api';
import Seo from '../seo/Seo';

interface OrderResponse {
  success: boolean;
  message?: string;
  data?: any;
}

function DetailRow({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-4 py-3">
      <dt className="text-ink-600">{label}</dt>
      <dd className="min-w-0 text-right font-semibold text-ink-1000 [overflow-wrap:anywhere]">{value}</dd>
    </div>
  );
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
      <div className="min-h-screen bg-white">
        <Header />
        <main className="site-container py-16">
          <div className="flex min-h-[400px] flex-col items-center justify-center text-center">
            <Loader2 className="mb-4 h-10 w-10 animate-spin text-ink-1000" />
            <p className="text-ink-600">Loading order details...</p>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  // Error state
  if (error || !orderData) {
    return (
      <div className="min-h-screen bg-white">
        <Header />
        <main className="site-container py-16">
          <div className="mx-auto flex min-h-[400px] max-w-md flex-col items-center justify-center text-center">
            <div className="mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-red-50">
              <AlertCircle className="h-8 w-8 text-red-600" />
            </div>
            <h1 className="mb-2 text-2xl font-bold tracking-tight text-ink-1000 sm:text-3xl">Order Not Found</h1>
            <p className="mb-8 text-ink-600">{error || 'Unable to load order details'}</p>
            <Link to="/sell-your-phone" className="btn-accent px-8">
              Back to Home
            </Link>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  // Extract data from backend response
  const device = orderData.deviceId;
  const recycler = orderData.recyclerId;
  const isSendPack = orderData.postageOption === 'send_pack';

  const steps: { title: ReactNode; detail?: string }[] = [
    {
      title: isSendPack
        ? 'Wait for your free postage pack to arrive, then pack your device'
        : 'Print your free label and attach it to your parcel',
      detail: isSendPack ? POSTAGE.pack : POSTAGE.label,
    },
    {
      title: 'Take it to your nearest Post Office, then tell us you’ve sent it',
      detail: 'Get a Proof of Postage receipt. Then open Track Order and press “Yes, I’ve sent my device” so the recycler knows to look out for it.',
    },
    {
      title: (
        <>
          Once received and inspected, payment will be sent within{' '}
          <span className="font-bold underline decoration-brand decoration-[3px] underline-offset-4">1-3 days</span>
        </>
      ),
    },
  ];

  return (
    <div className="min-h-screen bg-white">
      <Seo title="Order Confirmed | Recycle My Device" description="Order Confirmed" path="/order-confirmation" noindex />
      <Header />

      <main className="site-container py-10 sm:py-16">
        {/* Success header */}
        <section className="mx-auto max-w-2xl text-center">
          <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-brand-100 sm:h-24 sm:w-24">
            <Check className="h-10 w-10 text-brand-700 sm:h-12 sm:w-12" strokeWidth={3} />
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-ink-1000 sm:text-4xl lg:text-5xl">
            Order Confirmed!
          </h1>
          <p className="mt-4 text-ink-600 sm:text-lg">
            Thank you for choosing Recycle My Device. Your order has been submitted successfully.
          </p>
          <p className="mt-3 text-sm text-ink-600 [overflow-wrap:anywhere]">
            <Mail className="-mt-0.5 mr-1.5 inline h-4 w-4 align-middle" />
            Confirmation email sent to{' '}
            <span className="font-semibold text-ink-1000">{orderData.customerEmail}</span>
          </p>
        </section>

        {/* Order number */}
        <div className="card-muted mx-auto mt-8 flex max-w-2xl flex-col items-center justify-between gap-1 px-5 py-4 sm:flex-row sm:gap-4 sm:px-6">
          <span className="text-sm font-medium text-ink-600">Order number</span>
          <span className="select-all font-mono text-base font-semibold tracking-wide text-ink-1000 sm:text-lg [overflow-wrap:anywhere]">
            {orderData.orderNumber}
          </span>
        </div>

        <div className="mx-auto mt-12 grid max-w-5xl gap-10 lg:mt-16 lg:grid-cols-2 lg:gap-12">
          {/* What happens next */}
          <section>
            <h2 className="text-2xl font-bold tracking-tight text-ink-1000">What happens next?</h2>
            <ol className="mt-6">
              {steps.map((step, index) => (
                <li key={index} className="relative flex gap-4 pb-8 last:pb-0">
                  {index < steps.length - 1 && (
                    <span
                      aria-hidden="true"
                      className="absolute bottom-2 left-5 top-12 -ml-px border-l-2 border-dashed border-ink-300"
                    />
                  )}
                  <span className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full bg-brand text-sm font-bold text-white">
                    {index + 1}
                  </span>
                  <div className="min-w-0 pt-2">
                    <h3 className="font-semibold leading-snug text-ink-1000">{step.title}</h3>
                    {step.detail && <p className="mt-1.5 text-sm text-ink-600">{step.detail}</p>}
                  </div>
                </li>
              ))}
            </ol>

            {/* Postage method */}
            <div className="card mt-8 flex items-start gap-4 p-5">
              <div className="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-full bg-brand-100">
                {isSendPack ? (
                  <Package className="h-5 w-5 text-ink-1000" />
                ) : (
                  <Printer className="h-5 w-5 text-ink-1000" />
                )}
              </div>
              <div className="min-w-0">
                <p className="text-sm text-ink-600">Postage method</p>
                <p className="font-semibold text-ink-1000">
                  {isSendPack ? 'Send a Pack From Us' : 'Print Our Label'}
                </p>
                <p className="mt-1 text-sm text-ink-600">
                  {isSendPack
                    ? 'A free prepaid postage pack, dispatched the next working day'
                    : 'A free prepaid label, emailed to you within 24 hours'}
                </p>
              </div>
            </div>

            <PostageNotes title="If it’s lost or damaged in the post" lines={['cover', 'moreCover']} className="mt-4" />
          </section>

          {/* Device details */}
          <aside className="card-muted h-fit p-5 sm:p-8">
            <h2 className="text-2xl font-bold tracking-tight text-ink-1000">Device details</h2>

            <div className="mt-6 flex items-center gap-4">
              <div className="flex h-20 w-20 flex-shrink-0 items-center justify-center rounded-xl bg-white sm:h-24 sm:w-24">
                <img
                  {...devicePicture(device?.image, '96px')}
                  alt={device?.name || 'Device'}
                  className="h-full w-full object-contain"
                  onError={onDeviceImageError}
                />
              </div>
              <h3 className="min-w-0 text-lg font-bold leading-snug text-ink-1000 sm:text-xl">
                {device?.name || 'Device'}
              </h3>
            </div>

            <dl className="mt-6 divide-y divide-ink-200 border-y border-ink-200 text-sm">
              <DetailRow label="Storage" value={orderData.storage} />
              <DetailRow label="Condition" value={<span className="capitalize">{orderData.deviceCondition}</span>} />
              <DetailRow label="Selling to" value={recycler?.companyName || recycler?.name} />
            </dl>

            <div className="mt-6 flex flex-wrap items-end justify-between gap-x-4 gap-y-1">
              <span className="text-sm font-medium text-ink-600">Offered price</span>
              <span className="text-4xl font-bold tracking-tight text-ink-1000">
                £{Number(orderData.amount).toFixed(2)}
              </span>
            </div>
          </aside>
        </div>

        {/* Actions */}
        <div className="mx-auto mt-12 flex max-w-sm flex-col gap-3 sm:max-w-none sm:flex-row sm:justify-center lg:mt-16">
          <Link to={`/track-order?order=${orderData.orderNumber}`} className="btn-accent px-8">
            Track your order
            <ArrowRight className="h-4 w-4" />
          </Link>
          <Link to="/sell-your-phone" className="btn-outline px-8">
            Sell another phone
          </Link>
        </div>
      </main>

      <Footer />
    </div>
  );
}
