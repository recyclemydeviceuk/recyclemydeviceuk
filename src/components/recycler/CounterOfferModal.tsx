import { ImagePlus, Loader2, X } from 'lucide-react';
import { ChangeEvent, FormEvent, useEffect, useRef, useState } from 'react';
import { counterOfferAPI } from '../../services/api';
import { ApiResult } from '../../services/apiTypes';
import { errorText, money } from '../../utils/format';
import { IMAGE_TYPES, shrinkImage } from '../../utils/image';
import Field from '../panel/Field';
import Modal from '../panel/Modal';
import { phoneDetails, phoneName, RecyclerOrder } from './orders';

/** The server takes five at most */
const MAX_PICTURES = 5;

interface CounterOfferModalProps {
  order: RecyclerOrder;
  onClose: () => void;
  onSent: () => void;
}

/** Asks the customer to accept a different price after the phone has been checked. */
export default function CounterOfferModal({ order, onClose, onSent }: CounterOfferModalProps) {
  const [price, setPrice] = useState('');
  const [reason, setReason] = useState('');
  const [pictures, setPictures] = useState<{ file: File; url: string }[]>([]);
  const [adding, setAdding] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');
  const links = useRef<string[]>([]);

  useEffect(() => () => links.current.forEach((url) => URL.revokeObjectURL(url)), []);

  const addPictures = async (event: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files || []);
    event.target.value = '';
    const room = MAX_PICTURES - pictures.length;
    setError(files.length > room ? `You can add up to ${MAX_PICTURES} pictures` : '');
    setAdding(true);
    try {
      const added = await Promise.all(files.slice(0, room).map((file) => shrinkImage(file, 1600, 'image/jpeg')));
      setPictures((current) => [
        ...current,
        ...added.map((file) => {
          const url = URL.createObjectURL(file);
          links.current.push(url);
          return { file, url };
        }),
      ]);
    } catch (failure) {
      setError(errorText(failure));
    } finally {
      setAdding(false);
    }
  };

  const amount = Number(price);
  const change = amount - order.amount;

  const send = async (event: FormEvent) => {
    event.preventDefault();
    if (!(amount > 0)) return setError('Please enter the new price');
    if (change === 0) return setError('The new price is the same as the current one');
    if (!reason.trim()) return setError('Please tell the customer why the price has changed');

    setError('');
    setSending(true);
    try {
      let images: { url: string }[] = [];
      if (pictures.length > 0) {
        const uploaded = (await counterOfferAPI.uploadImages(pictures.map(({ file }) => file))) as ApiResult<{ url: string }[]>;
        images = uploaded.data || [];
      }
      await counterOfferAPI.create({ orderId: order._id, amendedPrice: amount, reason: reason.trim(), images });
      onSent();
    } catch (failure) {
      setError(errorText(failure, 'We couldn’t send this offer. Please try again.'));
      setSending(false);
    }
  };

  return (
    <Modal
      title={`Change the price of ${order.orderNumber}`}
      onClose={onClose}
      footer={
        <>
          <button type="button" onClick={onClose} className="panel-btn panel-btn-outline">
            Cancel
          </button>
          <button type="submit" form="counter-offer" disabled={sending || adding} className="panel-btn panel-btn-primary">
            {sending && <Loader2 aria-hidden="true" className="h-4 w-4 animate-spin" />}
            Send to customer
          </button>
        </>
      }
    >
      <form id="counter-offer" onSubmit={send} className="space-y-5">
        <div className="card-muted p-4 text-sm text-ink-700">
          <p className="font-semibold text-ink-1000">{phoneName(order)}</p>
          <p>{phoneDetails(order)}</p>
          <p className="mt-2">
            Current price <span className="font-semibold text-ink-1000">{money(order.amount)}</span>
          </p>
        </div>

        <Field
          label="New price (£)"
          hint={amount > 0 && change !== 0 ? `${money(Math.abs(change))} ${change > 0 ? 'more' : 'less'} than the current price` : undefined}
        >
          <input
            type="text"
            inputMode="decimal"
            value={price}
            onChange={(event) => /^\d*\.?\d{0,2}$/.test(event.target.value) && setPrice(event.target.value)}
            className="panel-input w-full"
          />
        </Field>

        <Field label="Reason" hint="The customer sees this in the email, with buttons to accept or decline.">
          <textarea
            value={reason}
            onChange={(event) => setReason(event.target.value)}
            rows={4}
            placeholder="For example: the screen is cracked"
            className="panel-input w-full"
          />
        </Field>

        <div>
          <p className="mb-1.5 text-sm font-medium text-ink-800">
            Pictures <span className="font-normal text-ink-500">(optional, up to {MAX_PICTURES})</span>
          </p>
          <div className="grid grid-cols-3 gap-3 sm:grid-cols-5">
            {pictures.map(({ url }, index) => (
              <div key={url} className="relative aspect-square">
                <img src={url} alt={`Picture ${index + 1}`} className="h-full w-full rounded-xl border border-ink-200 object-cover" />
                <button
                  type="button"
                  onClick={() => setPictures(pictures.filter((picture) => picture.url !== url))}
                  aria-label={`Remove picture ${index + 1}`}
                  className="absolute -right-2 -top-2 rounded-full border border-ink-200 bg-white p-1 text-ink-700 hover:text-red-600"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            ))}
            {pictures.length < MAX_PICTURES && (
              <label className="flex aspect-square cursor-pointer flex-col items-center justify-center gap-1 rounded-xl border border-dashed border-ink-300 text-xs font-medium text-ink-600 focus-within:border-brand hover:border-brand hover:text-brand-700">
                {adding ? <Loader2 aria-label="Adding" className="h-6 w-6 animate-spin" /> : <ImagePlus aria-hidden="true" className="h-6 w-6" />}
                Add
                <input type="file" multiple accept={IMAGE_TYPES} onChange={addPictures} disabled={adding} className="sr-only" />
              </label>
            )}
          </div>
        </div>

        {error && (
          <p role="alert" className="text-sm font-medium text-red-600">
            {error}
          </p>
        )}
      </form>
    </Modal>
  );
}
