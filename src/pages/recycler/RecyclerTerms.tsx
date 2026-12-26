import Loading from '../../components/panel/Loading';
import PanelPage from '../../components/panel/PanelPage';
import AskToChange from '../../components/recycler/AskToChange';
import RecyclerTermsView from '../../components/RecyclerTermsView';
import { useRecycler } from '../../contexts/RecyclerContext';
import { SavedTerms } from '../../data/offer';
import { useLoad } from '../../hooks/useLoad';
import { recyclerAPI } from '../../services/api';
import { shortDate } from '../../utils/format';

/** The recycler's promises and terms, as customers read them. We change them when the recycler emails us. */
export default function RecyclerTermsPage() {
  const { profile } = useRecycler();
  const { data, error, reload } = useLoad<SavedTerms>(recyclerAPI.terms.get);
  const missing = data && (!data.offer.payPeriod || !data.offer.priceHeldDays);

  return (
    <PanelPage title="Terms & Payment" subtitle="How fast you pay, how long you hold a price, and the terms customers agree to">
      {data ? (
        <>
          <AskToChange title={missing ? 'Tell us your pay period and price hold' : 'Need to change something here?'} about="terms and payment">
            {missing
              ? 'Customers look for these when they choose who to sell to, and we don’t have yours yet.'
              : 'Tell us the new wording or the option you want, and we’ll check it and update it for you.'}
          </AskToChange>

          <section className="card p-5 sm:p-6">
            <h2 className="text-lg font-bold text-ink-1000">What customers see</h2>
            <p className="mb-5 mt-1 text-sm text-ink-600">
              {data.terms
                ? `Your terms are version ${data.terms.version}, published ${shortDate(data.terms.publishedAt)}. Every order keeps the version its customer agreed to.`
                : 'These are saved with every order.'}
            </p>
            <RecyclerTermsView name={profile?.companyName || 'Your company'} offer={data.offer} terms={data.terms} conditions={data.conditions} everyCondition />
            {data.history.length > 1 && (
              <p className="mt-4 text-xs text-ink-500">
                Earlier versions: {data.history.slice(1).map(({ version, publishedAt }) => `version ${version} (${shortDate(publishedAt)})`).join(', ')}.
              </p>
            )}
          </section>
        </>
      ) : (
        <Loading error={error} onRetry={reload} />
      )}
    </PanelPage>
  );
}
