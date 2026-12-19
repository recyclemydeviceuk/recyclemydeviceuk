import { ChevronDown } from 'lucide-react';
import { RecyclerTerms } from '../data/offer';
import TermsText from './TermsText';

interface AcceptTermsProps {
  /** The recycler buying the phone. */
  name: string;
  /** Undefined while loading, null when the recycler has no terms of its own. */
  terms: RecyclerTerms | null | undefined;
  agreed: boolean;
  onAgree: (agreed: boolean) => void;
  open: boolean;
  onToggle: () => void;
}

const day = (value: string) => new Date(value).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });

const termsOfUse = (
  <a href="/terms-and-conditions" target="_blank" rel="noopener noreferrer" className="font-semibold text-brand-700 underline underline-offset-2">
    terms of use
  </a>
);

/** The last step of checkout: the customer ticks to accept the recycler's terms, which they can read right here. */
export default function AcceptTerms({ name, terms, agreed, onAgree, open, onToggle }: AcceptTermsProps) {
  return (
    <div id="accept-terms" className="mb-5 scroll-mt-24 rounded-2xl bg-ink-100 p-4 text-sm leading-relaxed">
      <label className="flex cursor-pointer items-start gap-3">
        <input
          type="checkbox"
          required
          checked={agreed}
          onChange={(event) => onAgree(event.target.checked)}
          className="mt-0.5 h-5 w-5 flex-shrink-0 accent-brand"
        />
        <span>
          <span className="block font-semibold text-ink-1000">I accept {name}’s terms and conditions</span>
          <span className="mt-0.5 block text-ink-600">
            and the Recycle My Device {termsOfUse}. {name} buys my phone and pays me.
          </span>
        </span>
      </label>

      <button
        type="button"
        onClick={onToggle}
        aria-expanded={open}
        aria-controls="recycler-terms"
        className="ml-8 mt-2 inline-flex items-center gap-1 font-semibold text-brand-700 underline underline-offset-2 hover:text-brand-800"
      >
        {open ? `Hide ${name}’s terms` : `Read ${name}’s terms`}
        <ChevronDown aria-hidden="true" className={`h-4 w-4 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>

      {open && (
        <div id="recycler-terms" className="ml-8 mt-3 max-h-80 space-y-4 overflow-y-auto rounded-xl bg-white p-4 text-ink-700 ring-1 ring-inset ring-ink-200">
          {terms === undefined ? (
            <p className="text-ink-500">Loading terms…</p>
          ) : terms ? (
            <>
              {terms.sections.map((section, index) => (
                <section key={index}>
                  <h3 className="font-semibold text-ink-1000">{section.heading}</h3>
                  <div className="mt-1 space-y-2">
                    <TermsText text={section.body} />
                  </div>
                </section>
              ))}
              <p className="border-t border-ink-200 pt-3 text-xs text-ink-500">
                Version {terms.version}, updated {day(terms.publishedAt)}. Our {termsOfUse} apply too.
              </p>
            </>
          ) : (
            <p>
              {name} hasn’t added terms of its own yet, so our {termsOfUse} cover this sale.
            </p>
          )}
        </div>
      )}
    </div>
  );
}
