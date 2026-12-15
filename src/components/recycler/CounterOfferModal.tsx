import React, { useState } from 'react';
import PanelModal from '../PanelModal';
import { counterOfferAPI } from '../../services/api';

interface CounterOfferModalProps {
  isOpen: boolean;
  onClose: () => void;
  order: {
    id: string;
    orderNumber: string;
    customerName: string;
    deviceName?: string;
    amount: number;
  };
  onSuccess: () => void;
}

const CounterOfferModal: React.FC<CounterOfferModalProps> = ({
  isOpen,
  onClose,
  order,
  onSuccess,
}) => {
  const [amendedPrice, setAmendedPrice] = useState(order.amount.toString());
  const [reason, setReason] = useState('');
  const [images, setImages] = useState<Array<{ url: string; file?: File }>>([]);
  const [isUploading, setIsUploading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setIsUploading(true);
    setError('');

    try {
      const newImages: Array<{ url: string; file: File }> = [];

      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        
        // Validate file type
        if (!file.type.startsWith('image/')) {
          setError('Only image files are allowed');
          continue;
        }

        // Validate file size (max 5MB)
        if (file.size > 5 * 1024 * 1024) {
          setError('Image size should not exceed 5MB');
          continue;
        }

        // Create preview URL
        const url = URL.createObjectURL(file);
        newImages.push({ url, file });
      }

      setImages([...images, ...newImages]);
    } catch (err: any) {
      setError(err.message || 'Failed to upload images');
    } finally {
      setIsUploading(false);
    }
  };

  const removeImage = (index: number) => {
    const newImages = [...images];
    // Revoke object URL to free memory
    URL.revokeObjectURL(newImages[index].url);
    newImages.splice(index, 1);
    setImages(newImages);
  };

  const uploadToS3 = async (files: File[]): Promise<Array<{ url: string; publicId: string }>> => {
    const response = await counterOfferAPI.uploadImages(files);
    console.log('S3 Upload response:', response);
    return response.data; // Fixed: response.data not response.data.data
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    // Validation
    if (!amendedPrice || parseFloat(amendedPrice) <= 0) {
      setError('Please enter a valid amended price');
      return;
    }

    if (!reason.trim()) {
      setError('Please provide a reason for the counter offer');
      return;
    }

    if (parseFloat(amendedPrice) === order.amount) {
      setError('Amended price must be different from the original price');
      return;
    }

    setIsSubmitting(true);

    try {
      // Upload images to S3 if any
      let uploadedImages: Array<{ url: string; publicId?: string }> = [];
      
      if (images.length > 0) {
        const filesToUpload = images.filter(img => img.file).map(img => img.file!);
        if (filesToUpload.length > 0) {
          uploadedImages = await uploadToS3(filesToUpload);
          console.log('Images uploaded to S3:', uploadedImages);
        }
      }

      // Create counter offer
      await counterOfferAPI.create({
        orderId: order.id,
        amendedPrice: parseFloat(amendedPrice),
        reason: reason.trim(),
        images: uploadedImages,
      });

      // Clean up object URLs
      images.forEach(img => URL.revokeObjectURL(img.url));

      onSuccess();
      onClose();
    } catch (err: any) {
      console.error('Counter offer creation error:', err);
      setError(err.response?.data?.message || err.message || 'Failed to create counter offer');
    } finally {
      setIsSubmitting(false);
    }
  };

  const busy = isSubmitting || isUploading;

  return (
    <PanelModal
      title="Counter offer"
      onClose={onClose}
      closeDisabled={isSubmitting}
      actions={
        <button type="submit" form="counter-offer" disabled={busy} className="btn-accent !px-5 !py-2">
          {isSubmitting ? 'Sending…' : 'Send offer'}
        </button>
      }
    >
      <form id="counter-offer" onSubmit={handleSubmit} className="space-y-5">
        <p className="text-night-300">
          {order.deviceName || 'Device'} from {order.customerName}, first offer £{order.amount.toFixed(2)}
        </p>

        {error && <p role="alert" className="text-sm text-red-300">{error}</p>}

        <div>
          <label htmlFor="new-price" className="field-label">New price (£)</label>
          <input
            id="new-price"
            type="number"
            step="0.01"
            min="0"
            value={amendedPrice}
            onChange={(e) => setAmendedPrice(e.target.value)}
            className="field"
            required
          />
        </div>

        <div>
          <label htmlFor="offer-reason" className="field-label">Reason</label>
          <textarea
            id="offer-reason"
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            rows={4}
            className="field resize-none"
            required
          />
        </div>

        <div>
          <p className="field-label">Photos (optional)</p>
          <div className="flex flex-wrap items-center gap-4">
            {images.map((image, index) => (
              <button key={image.url} type="button" onClick={() => removeImage(index)} className="text-xs text-night-400 hover:text-red-300">
                <img src={image.url} alt={`Photo ${index + 1}`} className="mb-1 h-16 w-16 rounded-lg object-cover" />
                Remove
              </button>
            ))}
            <label className="cursor-pointer text-sm text-brand hover:text-brand-200">
              {isUploading ? 'Adding…' : 'Add photos'}
              <input type="file" multiple accept="image/*" onChange={handleImageUpload} className="sr-only" disabled={isUploading} />
            </label>
          </div>
        </div>
      </form>
    </PanelModal>
  );
};

export default CounterOfferModal;
