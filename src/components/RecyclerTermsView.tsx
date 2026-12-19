import { Link } from 'react-router-dom';
import { CONDITION_KEYS, conditionText, offerFacts, RecyclerOffer, RecyclerTerms } from '../data/offer';
import TermsText from './TermsText';

interface RecyclerTermsViewProps {
  name: string;
  offer?: RecyclerOffer;
  terms: RecyclerTerms | null;
}

const postageText = (offer?: RecyclerOffer) => {
  const label = offer?.postageLabel !== false;
  const pack = offer?.postagePack !== false;
  if (label && pack) return 'Free label or postage pack';
  return label ? 'Free label you print' : 'Free postage pack';
};

/** A recycler's promises and terms, as customers read them. */
export default function RecyclerTermsView({ name, offer, terms }: RecyclerTermsViewProps) {
  const facts = [...offerFacts(offer), ['Postage', postageText(offer)] as [string, string]];
  return (
    <div className="space-y-6">
      <dl className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {facts.map(([label, value]) => (
          <div key={label} className="rounded-2xl bg-ink-100 p-3">
            <dt className="text-xs font-medium text-ink-500">{label}</dt>
            <dd className="mt-0.5 text-sm font-semibold text-ink-1000">{value}</dd>
          </div>
        ))}
      </dl>

      {offer?.conditions && Object.keys(offer.conditions).length > 0 && (
        <section>
          <h3 className="font-bold text-ink-1000">How {name} grades phones</h3>
          <dl className="mt-2 space-y-3 text-sm leading-relaxed">
            {CONDITION_KEYS.map((key) => (
              <div key={key}>
                <dt className="font-semibold capitalize text-ink-1000">{key}</dt>
                <dd className="whitespace-pre-line text-ink-700">{conditionText(offer, key).text}</dd>
              </div>
            ))}
          </dl>
        </section>
      )}

      {terms ? (
        <>
          {terms.sections.map((section, index) => (
            <section key={index}>
              <h3 className="font-bold text-ink-1000">{section.heading}</h3>
              <div className="mt-2 space-y-3 text-sm leading-relaxed text-ink-700">
                <TermsText text={section.body} />
              </div>
            </section>
          ))}
          <p className="border-t border-ink-200 pt-4 text-xs text-ink-500">
            {name}’s terms, version {terms.version}, updated{' '}
            {new Date(terms.publishedAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}. {name} buys your phone, not
            Recycle My Device. Our{' '}
            <Link to="/terms-and-conditions" className="underline underline-offset-2">
              terms of use
            </Link>{' '}
            apply too.
          </p>
        </>
      ) : (
        <p className="rounded-2xl bg-ink-100 p-4 text-sm text-ink-700">
          {name} hasn’t added its own terms yet. {name} buys your phone, and our{' '}
          <Link to="/terms-and-conditions" className="font-semibold text-brand-700 underline underline-offset-2">
            terms of use
          </Link>{' '}
          apply.
        </p>
      )}
    </div>
  );
}
