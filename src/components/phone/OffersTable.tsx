import { Check, Landmark, Loader2, ShieldCheck, Trophy, Truck } from 'lucide-react';
import { conditionText, PAY_PERIODS, postageText, returnLabel } from '../../data/offer';
import { Offer, pounds } from '../../seo/prices';
import { countLabel } from '../../services/reviews';
import Stars from '../Stars';

interface OffersTableProps {
  offers: Offer[];
  /** Which recycler's price is being checked before checkout. */
  checking: string | null;
  onSell: (offer: Offer) => void;
  /** The chosen condition, to show how each recycler grades it. */
  condition: string;
}

// The same columns for the headings and every row, on wide screens
const COLUMNS = 'lg:grid-cols-[minmax(0,1.7fr),minmax(0,0.85fr),minmax(0,0.8fr),minmax(0,1.05fr),minmax(0,0.75fr),12.5rem]';

const initials = (name: string) =>
  name
    .split(/\s+/)
    .map((word) => word[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

/** What each recycler promises, in the order of the column headings. */
const facts = ({ recycler: { offer } }: Offer): [string, string][] => [
  ['Payment', offer?.payPeriod ? PAY_PERIODS[offer.payPeriod] : 'Bank transfer'],
  ['Price held', offer?.priceHeldDays ? `${offer.priceHeldDays} days` : '–'],
  ['Postage', postageText(offer)],
  ['Return fee', returnLabel(offer?.returnFee) || '–'],
];

/** Every offer for the chosen options, highest price first and marked. */
export default function OffersTable({ offers, checking, onSell, condition }: OffersTableProps) {
  // A recycler's own wording for the chosen condition; its terms are shown at checkout
  const grading = (offer: Offer) => conditionText(offer.recycler.offer, condition);
  if (!offers.length) {
    return (
      <div className="rounded-3xl bg-ink-100 px-6 py-14 text-center">
        <p className="text-lg font-semibold text-ink-1000">No offers for this one right now</p>
        <p className="mt-1 text-sm text-ink-600">Try another storage size, network or condition.</p>
      </div>
    );
  }

  return (
    <>
      <div className={`hidden gap-5 px-6 pb-3 text-xs font-semibold uppercase tracking-wide text-ink-500 lg:grid ${COLUMNS}`} aria-hidden="true">
        <span>Recycler</span>
        {facts(offers[0]).map(([label]) => (
          <span key={label}>{label}</span>
        ))}
        <span className="text-right">Price</span>
      </div>

      <ol className="space-y-3">
        {offers.map((offer, index) => {
          const best = index === 0;
          const { recycler } = offer;
          return (
            <li
              key={recycler.id}
              className={`rounded-2xl border p-4 sm:p-5 lg:grid lg:items-center lg:gap-5 lg:px-6 ${COLUMNS} ${
                best ? 'border-brand bg-brand-50' : 'border-ink-200 bg-white'
              }`}
            >
              {/* Recycler */}
              <div className="flex items-center gap-3">
                <span className="flex h-12 w-12 flex-shrink-0 items-center justify-center overflow-hidden rounded-full border border-ink-200 bg-white">
                  {recycler.logo ? (
                    <img src={recycler.logo} alt="" className="h-full w-full object-contain" />
                  ) : (
                    <span className="text-sm font-bold text-ink-1000">{initials(recycler.name)}</span>
                  )}
                </span>
                <div className="min-w-0 flex-1">
                  {best && (
                    <span className="mb-1 inline-flex items-center gap-1 rounded-full bg-brand px-2 py-0.5 text-[11px] font-semibold text-white">
                      <Trophy aria-hidden="true" className="h-3 w-3" />
                      Highest price
                    </span>
                  )}
                  <p className="truncate font-bold text-ink-1000">{recycler.name}</p>
                  <p className="text-xs text-ink-600">
                    {recycler.score ? (
                      <span className="inline-flex items-center gap-1.5">
                        <Stars rating={recycler.score.average} size="h-3.5 w-3.5" />
                        <span className="font-semibold text-ink-1000">{recycler.score.average.toFixed(1)}</span>
                        <span>({countLabel(recycler.score.count)})</span>
                      </span>
                    ) : (
                      'Verified recycler'
                    )}
                  </p>
                  {recycler.usps.length > 0 && (
                    <ul className="mt-1.5 hidden space-y-0.5 sm:block">
                      {recycler.usps.slice(0, 2).map((usp) => (
                        <li key={usp} className="flex items-center gap-1.5 text-xs text-ink-700">
                          <Check aria-hidden="true" className="h-3.5 w-3.5 flex-shrink-0 text-brand-700" />
                          <span className="truncate">{usp}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>

              {/* What it promises: small boxes on phones, columns on wide screens */}
              <dl className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4 lg:contents">
                {facts(offer).map(([label, value]) => (
                  <div key={label} className={`min-w-0 rounded-xl px-3 py-2 lg:rounded-none lg:bg-transparent lg:p-0 ${best ? 'bg-white' : 'bg-ink-100'}`}>
                    <dt className="text-[11px] font-medium text-ink-500 lg:sr-only">{label}</dt>
                    <dd className="text-sm font-semibold text-ink-1000">{value}</dd>
                  </div>
                ))}
              </dl>

              {/* Price */}
              <div className="mt-4 flex items-center justify-between gap-4 border-t border-ink-200 pt-4 lg:mt-0 lg:justify-end lg:border-0 lg:pt-0">
                <p className="text-2xl font-bold tracking-tight text-ink-1000">{pounds(offer.price)}</p>
                <button
                  type="button"
                  onClick={() => onSell(offer)}
                  disabled={checking !== null}
                  data-sell={best ? '' : undefined}
                  className={`${best ? 'btn-accent' : 'btn-outline'} px-5 py-2.5`}
                >
                  {checking === recycler.id && <Loader2 aria-hidden="true" className="h-4 w-4 animate-spin" />}
                  Sell now
                </button>
              </div>

              {grading(offer).own && (
                <p className="mt-4 border-t border-ink-200 pt-3 text-xs leading-relaxed text-ink-600 lg:col-span-full lg:mt-0">
                  <span className="font-semibold text-ink-1000">
                    What {recycler.name} counts as {condition.toLowerCase()}:
                  </span>{' '}
                  {grading(offer).text}
                </p>
              )}
            </li>
          );
        })}
      </ol>

      <ul className="mt-5 flex flex-wrap gap-x-6 gap-y-2 text-sm text-ink-600">
        {[
          { icon: Truck, text: 'Free postage with every offer' },
          { icon: Landmark, text: 'Paid straight to your bank account' },
          { icon: ShieldCheck, text: 'Every recycler is approved by us' },
        ].map(({ icon: Icon, text }) => (
          <li key={text} className="flex items-center gap-2">
            <Icon aria-hidden="true" className="h-4 w-4 text-brand-700" />
            {text}
          </li>
        ))}
      </ul>
    </>
  );
}
