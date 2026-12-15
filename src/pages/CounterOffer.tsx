import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Check, X, AlertCircle, Loader, ArrowRight, FileText, Calendar, Package, ZoomIn, ZoomOut, ChevronLeft, ChevronRight } from 'lucide-react';
import { counterOfferAPI } from '../services/api';

const CounterOffer: React.FC = () => {
  const { token } = useParams<{ token: string }>();
  const navigate = useNavigate();
  const [counterOffer, setCounterOffer] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [customerNotes, setCustomerNotes] = useState('');
  const [showNotesInput, setShowNotesInput] = useState(false);
  const [actionType, setActionType] = useState<'accept' | 'decline' | null>(null);
  const [selectedImageIndex, setSelectedImageIndex] = useState<number | null>(null);
  const [zoomLevel, setZoomLevel] = useState(1);

  useEffect(() => {
    if (token) {
      fetchCounterOffer();
    }
  }, [token]);

  const fetchCounterOffer = async () => {
    try {
      setLoading(true);
      setError('');
      const response: any = await counterOfferAPI.getByToken(token!);
      
      if (response.success) {
        setCounterOffer(response.data);
      } else {
        setError(response.message || 'Failed to load counter offer');
      }
    } catch (err: any) {
      console.error('Error fetching counter offer:', err);
      setError(err.response?.data?.message || 'Failed to load counter offer. Please check your link.');
    } finally {
      setLoading(false);
    }
  };

  const handleAccept = async () => {
    setActionType('accept');
    // For accept, don't show notes input - just confirm immediately
    setCustomerNotes('');
    setShowNotesInput(false);
    // Call confirm action directly for accept
    setTimeout(() => confirmAcceptAction(), 0);
  };

  const handleDecline = async () => {
    setActionType('decline');
    setShowNotesInput(true);
  };

  const confirmAction = async () => {
    if (actionType !== 'decline') return;

    setIsProcessing(true);
    setError('');

    try {
      const response: any = await counterOfferAPI.decline(token!, customerNotes);

      if (response.success) {
        await fetchCounterOffer();
        setShowNotesInput(false);
        setActionType(null);
        setCustomerNotes('');
      } else {
        setError(response.message || 'Failed to decline counter offer');
      }
    } catch (err: any) {
      console.error('Error declining counter offer:', err);
      setError(err.response?.data?.message || 'Failed to decline counter offer');
    } finally {
      setIsProcessing(false);
    }
  };

  const confirmAcceptAction = async () => {
    setIsProcessing(true);
    setError('');

    try {
      const response: any = await counterOfferAPI.accept(token!, '');
      if (response.success) {
        await fetchCounterOffer();
        setActionType(null);
      } else {
        setError(response.message || 'Failed to accept counter offer');
      }
    } catch (err: any) {
      console.error('Error accepting counter offer:', err);
      setError(err.response?.data?.message || 'Failed to accept counter offer');
    } finally {
      setIsProcessing(false);
    }
  };

  const cancelAction = () => {
    setShowNotesInput(false);
    setActionType(null);
    setCustomerNotes('');
  };

  const openImageModal = (index: number) => {
    setSelectedImageIndex(index);
    setZoomLevel(1);
  };

  const closeImageModal = () => {
    setSelectedImageIndex(null);
    setZoomLevel(1);
  };

  const nextImage = () => {
    if (counterOffer.images && selectedImageIndex !== null) {
      setSelectedImageIndex((selectedImageIndex + 1) % counterOffer.images.length);
      setZoomLevel(1);
    }
  };

  const prevImage = () => {
    if (counterOffer.images && selectedImageIndex !== null) {
      setSelectedImageIndex((selectedImageIndex - 1 + counterOffer.images.length) % counterOffer.images.length);
      setZoomLevel(1);
    }
  };

  const zoomIn = () => {
    setZoomLevel(prev => Math.min(prev + 0.25, 3));
  };

  const zoomOut = () => {
    setZoomLevel(prev => Math.max(prev - 0.25, 0.5));
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-night-900 p-4">
        <div className="text-center">
          <div className="mx-auto mb-4 h-12 w-12 animate-spin rounded-full border-4 border-brand border-t-transparent"></div>
          <p className="font-medium text-night-300">Loading counter offer...</p>
        </div>
      </div>
    );
  }

  if (error && !counterOffer) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-night-900 p-4">
        <div className="card w-full max-w-md p-8 text-center">
          <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-red-500/10">
            <AlertCircle className="h-8 w-8 text-red-400" />
          </div>
          <h2 className="mb-2 text-2xl font-bold tracking-tight text-white">Counter Offer Not Found</h2>
          <p className="mb-6 text-night-300">{error}</p>
          <button onClick={() => navigate('/')} className="btn-dark w-full">
            Go to Home
          </button>
        </div>
      </div>
    );
  }

  if (!counterOffer) {
    return null;
  }

  const isExpired = counterOffer.status === 'expired' || (new Date(counterOffer.expiresAt) < new Date() && counterOffer.status === 'pending');
  const isAlreadyActioned = counterOffer.status === 'accepted' || counterOffer.status === 'declined';
  const canTakeAction = counterOffer.status === 'pending' && !isExpired;
  const isAccepted = counterOffer.status === 'accepted';

  return (
    <div className="min-h-screen bg-night-950">
      <main className="mx-auto w-full max-w-4xl px-4 py-10 sm:px-6 sm:py-16 lg:px-8">
        {/* Header */}
        <header className="mb-8 flex flex-col gap-4 sm:mb-10 sm:flex-row sm:items-end sm:justify-between">
          <div className="min-w-0">
            <p className="text-sm font-medium text-night-300">
              Order <span className="select-all font-mono font-semibold text-white">#{counterOffer.orderNumber}</span>
            </p>
            <h1 className="mt-2 text-3xl font-bold tracking-tight text-white sm:text-4xl">Counter Offer Received</h1>
          </div>
          <div className="flex flex-wrap gap-2">
            {counterOffer.status === 'accepted' && (
              <span className="inline-flex items-center gap-2 rounded-full bg-brand/20 px-4 py-2 text-sm font-semibold text-brand">
                <Check className="h-4 w-4" />
                Accepted
              </span>
            )}
            {counterOffer.status === 'declined' && (
              <span className="inline-flex items-center gap-2 rounded-full bg-red-500/10 px-4 py-2 text-sm font-semibold text-red-300">
                <X className="h-4 w-4" />
                Declined
              </span>
            )}
            {isExpired && (
              <span className="inline-flex items-center gap-2 rounded-full bg-white/[0.04] px-4 py-2 text-sm font-semibold text-night-200">
                <AlertCircle className="h-4 w-4" />
                Expired
              </span>
            )}
          </div>
        </header>

        {/* Alert Messages */}
        {error && (
          <div className="mb-6 flex items-start gap-3 rounded-2xl border border-red-500/25 bg-red-500/10 p-4">
            <AlertCircle className="mt-0.5 h-5 w-5 flex-shrink-0 text-red-400" />
            <p className="text-sm text-red-300">{error}</p>
          </div>
        )}

        {isAlreadyActioned && (
          <div
            className={`mb-6 rounded-2xl border p-5 sm:p-6 ${
              isAccepted ? 'border-brand/25 bg-brand/15' : 'border-red-500/25 bg-red-500/10'
            }`}
          >
            <div className="flex items-start gap-4">
              <div
                className={`flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full ${
                  isAccepted ? 'bg-brand/20 text-brand' : 'bg-red-500/15 text-red-300'
                }`}
              >
                {isAccepted ? <Check className="h-5 w-5" strokeWidth={3} /> : <X className="h-5 w-5" strokeWidth={3} />}
              </div>
              <div className="min-w-0 flex-1">
                <h3 className={`text-lg font-bold ${isAccepted ? 'text-white' : 'text-red-200'}`}>
                  {isAccepted ? 'Counter Offer Accepted' : 'Counter Offer Declined'}
                </h3>
                <p className={`mt-1 ${isAccepted ? 'text-night-200' : 'text-red-300'}`}>
                  You {counterOffer.status} this counter offer on {new Date(counterOffer.respondedAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}.
                </p>
                {counterOffer.customerNotes && (
                  <div className={`mt-4 border-t pt-4 ${isAccepted ? 'border-brand/25' : 'border-red-500/25'}`}>
                    <p className="mb-1 text-sm font-semibold text-night-100">Your feedback:</p>
                    <p className="text-sm italic text-night-300 [overflow-wrap:anywhere]">"{counterOffer.customerNotes}"</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {isExpired && !isAlreadyActioned && (
          <div className="card-muted mb-6 p-5 sm:p-6">
            <h3 className="mb-2 text-lg font-bold text-white">Counter Offer Expired</h3>
            <p className="text-night-200">This counter offer expired on {new Date(counterOffer.expiresAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}.</p>
            <p className="mt-2 text-night-300">Please contact us if you'd like to discuss this order further.</p>
          </div>
        )}

        {/* Main Content */}
        <div className="mb-6 grid grid-cols-1 gap-6 lg:grid-cols-5">
          <div className="space-y-6 lg:col-span-3">
            {/* Price Comparison */}
            <section className="card-muted p-5 sm:p-8">
              <h2 className="text-sm font-semibold uppercase tracking-wide text-night-300">Price Adjustment</h2>
              <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-8">
                <div>
                  <p className="text-sm text-night-300">Original Offer</p>
                  <p className="mt-1 text-xl font-semibold text-night-400 line-through decoration-2 sm:text-2xl">
                    £{counterOffer.originalPrice.toFixed(2)}
                  </p>
                </div>
                <ArrowRight className="h-5 w-5 flex-shrink-0 rotate-90 text-night-500 sm:h-6 sm:w-6 sm:rotate-0" />
                <div className="min-w-0">
                  <p className="text-sm text-night-300">Revised Offer</p>
                  <p className="mt-1 text-4xl font-bold tracking-tight text-white sm:text-5xl">
                    £{counterOffer.amendedPrice.toFixed(2)}
                  </p>
                </div>
              </div>
            </section>

            {/* Reason */}
            <section className="card p-5 sm:p-6">
              <h2 className="mb-3 flex items-center gap-2 text-lg font-bold text-white">
                <FileText className="h-5 w-5" />
                Reason for Adjustment
              </h2>
              <p className="leading-relaxed text-night-300 [overflow-wrap:anywhere]">{counterOffer.reason}</p>
            </section>
          </div>

          {/* Order Details */}
          <section className="card h-fit p-5 sm:p-6 lg:col-span-2">
            <h2 className="mb-4 flex items-center gap-2 text-lg font-bold text-white">
              <Package className="h-5 w-5" />
              Order Details
            </h2>
            <dl className="divide-y divide-white/[0.08]">
              <div className="pb-3">
                <dt className="text-sm text-night-400">Customer</dt>
                <dd className="mt-0.5 font-semibold text-white [overflow-wrap:anywhere]">{counterOffer.customerName}</dd>
              </div>
              <div className="py-3">
                <dt className="text-sm text-night-400">Email</dt>
                <dd className="mt-0.5 font-semibold text-white [overflow-wrap:anywhere]">{counterOffer.customerEmail}</dd>
              </div>
              {counterOffer.orderId?.deviceName && (
                <div className="py-3">
                  <dt className="text-sm text-night-400">Device</dt>
                  <dd className="mt-0.5 font-semibold text-white">{counterOffer.orderId.deviceName}</dd>
                  {counterOffer.orderId.deviceCondition && (
                    <dd className="text-sm text-night-300">Condition: {counterOffer.orderId.deviceCondition}</dd>
                  )}
                </div>
              )}
              <div className="pt-3">
                <dt className="text-sm text-night-400">Created By</dt>
                <dd className="mt-0.5 font-semibold text-white">{counterOffer.createdByName || 'Recycler'}</dd>
              </div>
            </dl>
          </section>
        </div>

        {/* Images */}
        {counterOffer.images && counterOffer.images.length > 0 && (
          <section className="card mb-6 p-5 sm:p-6">
            <h2 className="flex items-center gap-2 text-lg font-bold text-white">
              <Package className="h-5 w-5" />
              Device Images ({counterOffer.images.length})
            </h2>
            <p className="mb-4 mt-1 text-sm text-night-300">Click on any image to view in full size</p>
            <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3">
              {counterOffer.images.map((image: any, index: number) => (
                <button
                  type="button"
                  key={index}
                  onClick={() => openImageModal(index)}
                  aria-label={`View device image ${index + 1}`}
                  className="group relative block overflow-hidden rounded-xl border border-white/[0.08] transition-colors hover:border-brand/60 focus:outline-none focus-visible:ring-4 focus-visible:ring-white/10"
                >
                  <img
                    src={image.url}
                    alt={`Device image ${index + 1}`}
                    className="h-36 w-full object-cover transition-transform duration-300 group-hover:scale-105 sm:h-48"
                  />
                  <div className="absolute inset-0 flex items-center justify-center bg-black/0 transition-colors group-hover:bg-black/40">
                    <ZoomIn className="h-8 w-8 text-white opacity-0 transition-opacity group-hover:opacity-100" />
                  </div>
                  <div className="absolute bottom-2 right-2 rounded-full bg-black/60 px-2 py-0.5 text-xs font-medium text-white">
                    {index + 1}/{counterOffer.images.length}
                  </div>
                </button>
              ))}
            </div>
          </section>
        )}

        {/* Image Lightbox Modal */}
        {selectedImageIndex !== null && counterOffer.images && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4" onClick={closeImageModal}>
            <button
              onClick={closeImageModal}
              aria-label="Close image"
              className="absolute right-4 top-4 z-10 flex h-12 w-12 items-center justify-center rounded-full bg-white/20 transition-colors hover:bg-white/30"
            >
              <X className="h-6 w-6 text-white" />
            </button>

            {/* Image Counter */}
            <div className="absolute left-4 top-4 z-10 rounded-full bg-white/20 px-4 py-2 text-sm font-semibold text-white backdrop-blur-sm">
              {selectedImageIndex + 1} / {counterOffer.images.length}
            </div>

            {/* Zoom Controls */}
            <div className="absolute bottom-4 left-1/2 z-10 flex -translate-x-1/2 items-center gap-3 rounded-full bg-white/20 px-3 py-2 backdrop-blur-sm">
              <button
                onClick={(e) => { e.stopPropagation(); zoomOut(); }}
                aria-label="Zoom out"
                className="flex h-10 w-10 items-center justify-center rounded-full bg-white/30 transition-colors hover:bg-night-900/50 disabled:opacity-40"
                disabled={zoomLevel <= 0.5}
              >
                <ZoomOut className="h-5 w-5 text-white" />
              </button>
              <span className="min-w-[60px] text-center text-sm font-semibold text-white">{Math.round(zoomLevel * 100)}%</span>
              <button
                onClick={(e) => { e.stopPropagation(); zoomIn(); }}
                aria-label="Zoom in"
                className="flex h-10 w-10 items-center justify-center rounded-full bg-white/30 transition-colors hover:bg-night-900/50 disabled:opacity-40"
                disabled={zoomLevel >= 3}
              >
                <ZoomIn className="h-5 w-5 text-white" />
              </button>
            </div>

            {/* Navigation Arrows */}
            {counterOffer.images.length > 1 && (
              <>
                <button
                  onClick={(e) => { e.stopPropagation(); prevImage(); }}
                  aria-label="Previous image"
                  className="absolute left-4 top-1/2 z-10 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full bg-white/20 transition-colors hover:bg-white/30"
                >
                  <ChevronLeft className="h-6 w-6 text-white" />
                </button>
                <button
                  onClick={(e) => { e.stopPropagation(); nextImage(); }}
                  aria-label="Next image"
                  className="absolute right-4 top-1/2 z-10 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full bg-white/20 transition-colors hover:bg-white/30"
                >
                  <ChevronRight className="h-6 w-6 text-white" />
                </button>
              </>
            )}

            {/* Image */}
            <div className="max-h-[90vh] max-w-6xl overflow-auto" onClick={(e) => e.stopPropagation()}>
              <img
                src={counterOffer.images[selectedImageIndex].url}
                alt={`Device image ${selectedImageIndex + 1}`}
                className="h-auto max-w-full transition-transform duration-200"
                style={{ transform: `scale(${zoomLevel})` }}
              />
            </div>
          </div>
        )}

        {/* Expiry Date */}
        {canTakeAction && (
          <div className="mb-6 flex items-start gap-3 rounded-2xl border border-brand/40 bg-brand/10 p-4">
            <Calendar className="mt-0.5 h-5 w-5 flex-shrink-0 text-white" />
            <p className="font-semibold text-white">
              This offer expires on {new Date(counterOffer.expiresAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}
            </p>
          </div>
        )}

        {/* Notes Input (shown when user clicks decline) */}
        {showNotesInput && actionType === 'decline' && (
          <section className="card mb-6 p-5 sm:p-6">
            <h3 className="mb-2 text-lg font-bold text-white">
              Declining Counter Offer
            </h3>
            <label htmlFor="decline-notes" className="mb-4 block text-sm text-night-300">
              Please let us know why you are declining this offer (optional).
            </label>
            <textarea
              id="decline-notes"
              value={customerNotes}
              onChange={(e) => setCustomerNotes(e.target.value)}
              rows={3}
              className="field mb-4 resize-none"
              placeholder="Your feedback (optional)..."
            />
            <div className="flex flex-col-reverse gap-3 sm:flex-row">
              <button
                onClick={cancelAction}
                disabled={isProcessing}
                className="btn-outline flex-1"
              >
                Cancel
              </button>
              <button
                onClick={confirmAction}
                disabled={isProcessing}
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-red-600 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-red-700 focus:outline-none focus-visible:ring-4 focus-visible:ring-red-500/40 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isProcessing ? (
                  <>
                    <Loader className="h-4 w-4 animate-spin" />
                    Processing...
                  </>
                ) : (
                  <>
                    <X className="h-4 w-4" />
                    Confirm Decline
                  </>
                )}
              </button>
            </div>
          </section>
        )}

        {/* Accept Confirmation (shown when user clicks accept) */}
        {showNotesInput && actionType === 'accept' && (
          <section className="card mb-6 p-5 sm:p-6">
            <h3 className="mb-2 text-lg font-bold text-white">
              Accepting Counter Offer
            </h3>
            <p className="mb-4 text-sm text-night-300">
              Are you sure you want to accept this counter offer? This action cannot be undone.
            </p>
            <div className="flex flex-col-reverse gap-3 sm:flex-row">
              <button
                onClick={cancelAction}
                disabled={isProcessing}
                className="btn-outline flex-1"
              >
                Cancel
              </button>
              <button
                onClick={confirmAcceptAction}
                disabled={isProcessing}
                className="btn-dark flex-1"
              >
                {isProcessing ? (
                  <>
                    <Loader className="h-4 w-4 animate-spin" />
                    Processing...
                  </>
                ) : (
                  <>
                    <Check className="h-4 w-4" />
                    Confirm Accept
                  </>
                )}
              </button>
            </div>
          </section>
        )}

        {/* Action Buttons */}
        {canTakeAction && !showNotesInput && (
          <section className="card p-5 sm:p-8">
            <h2 className="text-center text-xl font-bold tracking-tight text-white sm:text-2xl">Your Decision</h2>
            <p className="mb-6 mt-2 text-center text-night-300">Please review the counter offer and make your decision</p>
            <div className="flex flex-col-reverse gap-3 sm:flex-row">
              <button
                onClick={handleDecline}
                className="btn-outline flex-1 py-3.5"
              >
                <X className="h-4 w-4" />
                Decline Offer
              </button>
              <button
                onClick={handleAccept}
                className="btn-dark flex-1 py-3.5"
              >
                <Check className="h-4 w-4" />
                Accept Offer
              </button>
            </div>
          </section>
        )}
      </main>
    </div>
  );
};

export default CounterOffer;
