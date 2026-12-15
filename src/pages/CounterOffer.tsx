import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { X, Loader, ZoomIn, ZoomOut, ChevronLeft, ChevronRight } from 'lucide-react';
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
      <div className="flex min-h-screen items-center justify-center bg-night-950 p-4">
        <Loader className="h-8 w-8 animate-spin text-night-400" aria-label="Loading offer" />
      </div>
    );
  }

  if (error && !counterOffer) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-night-950 p-4">
        <div className="w-full max-w-md text-center">
          <h2 className="mb-2 text-2xl font-bold tracking-tight text-white">Offer not found</h2>
          <p className="mb-6 text-night-300">{error}</p>
          <button onClick={() => navigate('/')} className="btn-accent">
            Go to home page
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
  const formatDate = (date: string) =>
    new Date(date).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });

  return (
    <div className="min-h-screen bg-night-950">
      <main className="mx-auto w-full max-w-2xl px-4 py-12 sm:px-6 sm:py-20">
        <p className="text-night-400">
          Order {counterOffer.orderNumber}
          {counterOffer.orderId?.deviceName && ` · ${counterOffer.orderId.deviceName}`}
        </p>
        <h1 className="mt-2 font-display text-4xl font-bold tracking-tight text-white sm:text-5xl">
          You have a new offer
        </h1>

        <div className="mt-8 flex items-baseline gap-5">
          <span className="font-display text-6xl font-bold tracking-tight text-brand sm:text-7xl">
            £{counterOffer.amendedPrice.toFixed(2)}
          </span>
          <span className="text-2xl text-night-400 line-through">
            <span className="sr-only">Original offer </span>£{counterOffer.originalPrice.toFixed(2)}
          </span>
        </div>

        <p className="mt-6 text-lg leading-relaxed text-night-200 [overflow-wrap:anywhere]">{counterOffer.reason}</p>

        {counterOffer.images && counterOffer.images.length > 0 && (
          <div className="mt-8 grid grid-cols-3 gap-3">
            {counterOffer.images.map((image: any, index: number) => (
              <button
                type="button"
                key={index}
                onClick={() => openImageModal(index)}
                aria-label={`View photo ${index + 1}`}
                className="aspect-square overflow-hidden rounded-2xl border border-white/10 transition-colors hover:border-brand/60 focus:outline-none focus-visible:ring-4 focus-visible:ring-brand/30"
              >
                <img src={image.url} alt="" className="h-full w-full object-cover" />
              </button>
            ))}
          </div>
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

        {error && (
          <p role="alert" className="mt-8 rounded-2xl border border-red-500/25 bg-red-500/10 p-4 text-red-300">
            {error}
          </p>
        )}

        <div className="mt-10 border-t border-white/[0.08] pt-8">
          {isAlreadyActioned && (
            <p className="text-lg text-white">
              You {counterOffer.status} this offer on {formatDate(counterOffer.respondedAt)}.
            </p>
          )}

          {isExpired && !isAlreadyActioned && (
            <p className="text-lg text-white">
              This offer expired on {formatDate(counterOffer.expiresAt)}. Please contact us if you still want to sell.
            </p>
          )}

          {canTakeAction && showNotesInput && (
            <>
              <label htmlFor="decline-notes" className="field-label">
                Why are you declining? (optional)
              </label>
              <textarea
                id="decline-notes"
                value={customerNotes}
                onChange={(e) => setCustomerNotes(e.target.value)}
                rows={3}
                className="field mb-4 resize-none"
              />
              <div className="flex flex-col-reverse gap-3 sm:flex-row">
                <button type="button" onClick={cancelAction} disabled={isProcessing} className="btn-outline h-12 flex-1">
                  Go back
                </button>
                <button
                  type="button"
                  onClick={confirmAction}
                  disabled={isProcessing}
                  className="inline-flex h-12 flex-1 items-center justify-center rounded-full bg-red-600 px-6 text-sm font-semibold text-white transition-colors hover:bg-red-700 focus:outline-none focus-visible:ring-4 focus-visible:ring-red-500/40 disabled:opacity-60"
                >
                  {isProcessing ? 'Declining...' : 'Decline offer'}
                </button>
              </div>
            </>
          )}

          {canTakeAction && !showNotesInput && (
            <>
              <div className="flex flex-col-reverse gap-3 sm:flex-row">
                <button type="button" onClick={handleDecline} disabled={isProcessing} className="btn-outline h-12 flex-1">
                  Decline
                </button>
                <button type="button" onClick={handleAccept} disabled={isProcessing} className="btn-accent h-12 flex-1">
                  {isProcessing ? 'Accepting...' : 'Accept offer'}
                </button>
              </div>
              <p className="mt-4 text-center text-sm text-night-400">Expires {formatDate(counterOffer.expiresAt)}</p>
            </>
          )}
        </div>
      </main>
    </div>
  );
};

export default CounterOffer;
