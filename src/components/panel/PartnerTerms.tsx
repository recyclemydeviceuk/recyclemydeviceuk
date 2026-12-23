import { Loader2 } from 'lucide-react';
import { ConditionMeanings, RecyclerOffer, RecyclerTerms } from '../../data/offer';
import { useLoad } from '../../hooks/useLoad';
import { adminAPI } from '../../services/api';
import RecyclerTermsView from '../RecyclerTermsView';

/** A recycler's promises and terms, as customers see them, inside the admin panel. */
export default function PartnerTerms({ id, name }: { id: string; name: string }) {
  const { data, error } = useLoad<{ offer: RecyclerOffer; terms: RecyclerTerms | null; conditions?: ConditionMeanings }>(() => adminAPI.recyclerTerms(id), id);
  return (
    <section className="border-t border-ink-200 pt-6">
      <h3 className="mb-4 text-base font-bold text-ink-1000">Payment and terms customers see</h3>
      {data ? (
        <>
          {!data.offer.payPeriod && <p className="mb-4 text-sm font-medium text-red-700">{name} hasn’t set its pay period or price hold yet.</p>}
          <RecyclerTermsView name={name} offer={data.offer} terms={data.terms} conditions={data.conditions} />
        </>
      ) : error ? (
        <p className="text-sm text-ink-600">{error}</p>
      ) : (
        <Loader2 aria-label="Loading" className="h-6 w-6 animate-spin text-brand" />
      )}
    </section>
  );
}
