import { Loader2 } from 'lucide-react';
import { RecyclerOffer } from '../data/offer';
import { usePublicTerms } from '../hooks/usePublicTerms';
import Modal from './panel/Modal';
import RecyclerTermsView from './RecyclerTermsView';

interface Props {
  recyclerId: string;
  name: string;
  onClose: () => void;
  /** The version an order agreed to; the newest when left out */
  version?: number;
  /** The promises saved on an order, shown instead of today's */
  offer?: RecyclerOffer;
}

/** A recycler's terms in a window over the page. */
export default function TermsModal({ recyclerId, name, onClose, version, offer }: Props) {
  const { data, failed } = usePublicTerms(recyclerId, version);
  return (
    <Modal title={`${name}’s terms`} onClose={onClose} wide>
      {data ? (
        <RecyclerTermsView name={data.recycler.name} offer={offer ? { ...data.offer, ...offer } : data.offer} terms={data.terms} conditions={data.conditions} />
      ) : failed ? (
        <p className="text-sm text-ink-700">We couldn’t load these terms. Please try again in a moment.</p>
      ) : (
        <Loader2 aria-label="Loading" className="mx-auto my-10 h-7 w-7 animate-spin text-brand" />
      )}
    </Modal>
  );
}
