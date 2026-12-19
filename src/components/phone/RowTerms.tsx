import { ChevronDown, ScrollText } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { conditionText } from '../../data/offer';
import { useNewestTerms } from '../../hooks/usePublicTerms';
import { Offer } from '../../seo/prices';
import TermsText from '../TermsText';

// Sections shown as a short summary before "Read all terms"
const SUMMARY = 3;

const BULLET = /^[-•*]\s+/;

/** A section's text on one line for the short summary: "We pay: by bank transfer, the same day we check your phone". */
const oneLine = (body: string) =>
  body.split('\n').reduce((text, raw) => {
    const line = raw.trim().replace(BULLET, '');
    if (!line) return text;
    if (!text) return line;
    return `${text}${BULLET.test(raw.trim()) && !text.endsWith(':') ? ',' : ''} ${line}`;
  }, '');

const day = (value: string) => new Date(value).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });

/** A recycler's terms inside its offer row: how it grades the chosen condition, a summary of each section, and the full text on request. */
export default function RowTerms({ recycler, condition }: { recycler: Offer['recycler']; condition: string }) {
  const [open, setOpen] = useState(false);
  const { terms, state } = useNewestTerms(recycler.id, recycler.hasTerms);
  const grading = conditionText(recycler.offer, condition);
  const termsLink = (
    <Link to="/terms-and-conditions" className="font-semibold text-brand-700 underline underline-offset-2 hover:text-brand-800">
      terms of use
    </Link>
  );

  return (
    <div className="mt-4 border-t border-ink-200 pt-4 text-xs leading-relaxed text-ink-600 lg:col-span-full lg:mt-0">
      <p className="flex items-center gap-1.5 font-semibold uppercase tracking-wide text-ink-500">
        <ScrollText aria-hidden="true" className="h-3.5 w-3.5 text-brand-700" />
        {recycler.name}’s terms
      </p>

      {grading.own && (
        <p className="mt-2">
          <span className="font-semibold text-ink-1000">What counts as {condition.toLowerCase()}:</span> {grading.text}
        </p>
      )}

      {state === 'loading' && <p className="mt-2 text-ink-500">Loading terms…</p>}

      {state !== 'loading' && !terms && (
        <p className="mt-2">
          {state === 'failed' ? 'We couldn’t load these terms just now. ' : `${recycler.name} hasn’t added terms of its own yet. `}
          Our {termsLink} apply.
        </p>
      )}

      {terms && !open && (
        <ul className="mt-2 grid gap-x-6 gap-y-2 sm:grid-cols-2 lg:grid-cols-3">
          {terms.sections.slice(0, SUMMARY).map((section, index) => (
            <li key={index} className="line-clamp-2 min-w-0">
              <span className="font-semibold text-ink-1000">{section.heading}:</span> {oneLine(section.body)}
            </li>
          ))}
        </ul>
      )}

      {terms && open && (
        <div className="mt-3 space-y-4 rounded-xl bg-white p-4 text-sm text-ink-700 ring-1 ring-inset ring-ink-200">
          {terms.sections.map((section, index) => (
            <section key={index}>
              <h4 className="font-semibold text-ink-1000">{section.heading}</h4>
              <div className="mt-1 space-y-2 leading-relaxed">
                <TermsText text={section.body} />
              </div>
            </section>
          ))}
          <p className="border-t border-ink-200 pt-3 text-xs text-ink-500">
            Version {terms.version}, updated {day(terms.publishedAt)}. {recycler.name} buys your phone, not Recycle My Device. Our {termsLink} apply
            too.
          </p>
        </div>
      )}

      {terms && (
        <button
          type="button"
          onClick={() => setOpen(!open)}
          aria-expanded={open}
          className="mt-2 inline-flex items-center gap-1 font-semibold text-brand-700 underline underline-offset-2 hover:text-brand-800"
        >
          {open ? 'Hide full terms' : 'Read full terms'}
          <ChevronDown aria-hidden="true" className={`h-3.5 w-3.5 transition-transform ${open ? 'rotate-180' : ''}`} />
        </button>
      )}
    </div>
  );
}
