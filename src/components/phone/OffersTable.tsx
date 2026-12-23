import { Check, HelpCircle, Landmark, Loader2, ShieldCheck, Trophy, Truck } from 'lucide-react';
import { conditionText, PAY_PERIODS, payText, RecyclerOffer, returnLabel } from '../../data/offer';
import { Offer, pounds } from '../../seo/prices';
import { countLabel } from '../../services/reviews';
import Stars from '../Stars';

interface OffersTableProps {
  /** The phone's name, when no recycler has a price for it in any form. */
  unpriced?: string;
  /** In the order to show them. */
  offers: Offer[];
  /** The recycler paying the most, marked "Highest price" whatever the order. */
  bestId: string | undefined;
  /** Which recycler's price is being checked before checkout. */
  checking: string | null;
  onSell: (offer: Offer) => void;
  /** The chosen condition, to show how each recycler grades it. */
  condition: string;
}

// The same columns for the heading bar and every row, on wide screens
const COLUMNS =
  'lg:grid-cols-[minmax(0,1.5fr),minmax(0,1.05fr),minmax(0,1.3fr),minmax(0,0.85fr),minmax(0,0.95fr),9rem] xl:grid-cols-[minmax(0,1.5fr),minmax(0,1.1fr),minmax(0,1.3fr),minmax(0,0.9fr),minmax(0,1fr),11rem]';

const initials = (name: string) =>
  name
    .split(/\s+/)
    .map((word) => word[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

/** How you post the phone and what happens if it's re-valued, as short ticked lines. */
const postage = (offer?: RecyclerOffer) => {
  const fee = returnLabel(offer?.returnFee);
  return [
    offer?.postageLabel !== false && 'Free postage label',
    offer?.postagePack !== false && 'Free postage pack',
    fee && (fee === 'Free' ? 'Free return if re-valued' : `${fee} to return if re-valued`),
  ].filter((line): line is string => Boolean(line));
};

/** "Same day", "In 3 days", or "By bank transfer" when the recycler hasn't said how soon. */
const getPaid = (offer?: RecyclerOffer) => {
  const period = offer?.payPeriod;
  if (!period || !PAY_PERIODS[period]) return 'By bank transfer';
  return period === 'same_day' || period === 'next_day' ? PAY_PERIODS[period] : `In ${PAY_PERIODS[period]}`;
};

/**
 * Every offer for the chosen options. On wide screens it's a table with a heading bar.
 * On phones each offer is a card in three parts, recycler, price and button, with what it includes underneath.
 */
export default function OffersTable({ unpriced, offers, bestId, checking, onSell, condition }: OffersTableProps) {
  if (!offers.length) {
    return (
      <div className="rounded-3xl bg-ink-100 px-6 py-14 text-center">
        <p className="text-lg font-semibold text-ink-1000">{unpriced ? 'No offers yet' : 'No offers for this one right now'}</p>
        <p className="mt-1 text-sm text-ink-600">
          {unpriced ? `Recyclers haven’t priced the ${unpriced} yet. Please check back soon.` : 'Try another storage size, network or condition.'}
        </p>
      </div>
    );
  }

  return (
    <>
      <div className="lg:rounded-2xl lg:border lg:border-ink-200">
        <div
          className={`hidden items-center gap-x-5 rounded-t-2xl bg-brand px-6 py-4 text-sm font-semibold text-white lg:grid ${COLUMNS}`}
          aria-hidden="true"
        >
          <span>Recycler</span>
          <span>Rating</span>
          <span>Postage</span>
          <span>Get paid</span>
          <span className="group relative flex items-center gap-1.5 whitespace-nowrap">
            Amount you’d be paid
            <HelpCircle className="h-4 w-4 flex-shrink-0" />
            <span className="invisible absolute right-0 top-full z-10 mt-3 w-64 whitespace-normal rounded-xl border border-ink-200 bg-white p-3 text-xs font-normal leading-relaxed text-ink-700 opacity-0 transition-opacity group-hover:visible group-hover:opacity-100">
              What the recycler pays if your phone matches the options you picked. Postage is free and nothing is taken off.
            </span>
          </span>
          <span />
        </div>

        <ol className="space-y-6 pt-3 lg:space-y-0 lg:divide-y lg:divide-ink-200 lg:pt-0">
          {offers.map((offer) => {
            const best = offer.recycler.id === bestId;
            const { recycler } = offer;
            const lines = postage(recycler.offer);
            const held = recycler.offer?.priceHeldDays;
            const grading = conditionText(recycler.offer, condition);
            return (
              <li
                key={recycler.id}
                className={`relative grid grid-cols-[minmax(0,1.15fr),minmax(0,1fr),minmax(0,1fr)] rounded-2xl border lg:items-center lg:gap-x-5 lg:gap-y-3 lg:rounded-none lg:border-0 lg:px-6 lg:py-6 lg:last:rounded-b-2xl ${COLUMNS} ${
                  best ? 'border-brand bg-brand-50' : 'border-ink-200 bg-white'
                }`}
              >
                {best && (
                  <span className="absolute -top-3.5 left-1/2 inline-flex -translate-x-1/2 items-center gap-1.5 whitespace-nowrap rounded-lg bg-brand px-3 py-1 text-xs font-bold text-white lg:hidden">
                    <Trophy aria-hidden="true" className="h-3.5 w-3.5" />
                    Highest price
                  </span>
                )}

                {/* Recycler and rating: one stacked part on phones, two columns on wide screens */}
                <div className="flex flex-col items-center justify-center gap-2 border-r border-ink-200 px-2 py-5 text-center lg:contents">
                  <div className="flex flex-col items-center gap-2 lg:order-1 lg:flex-row lg:gap-3 lg:text-left">
                    <span className="flex h-14 w-14 flex-shrink-0 items-center justify-center overflow-hidden rounded-xl border border-ink-200 bg-white lg:h-16 lg:w-16">
                      {recycler.logo ? (
                        <img src={recycler.logo} alt="" loading="lazy" className="h-full w-full object-contain" />
                      ) : (
                        <span className="text-base font-bold text-ink-1000">{initials(recycler.name)}</span>
                      )}
                    </span>
                    <div className="min-w-0">
                      <p className="text-xs font-bold leading-tight text-ink-1000 lg:text-base">{recycler.name}</p>
                      {best && (
                        <span className="mt-1.5 hidden items-center gap-1 rounded-md bg-brand px-2 py-0.5 text-[11px] font-semibold text-white lg:inline-flex">
                          <Trophy aria-hidden="true" className="h-3 w-3" />
                          Highest price
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="lg:order-2">
                    {recycler.score ? (
                      <>
                        <Stars rating={recycler.score.average} size="h-3.5 w-3.5 lg:h-4 lg:w-4" />
                        <p className="mt-1 text-[11px] text-ink-600 lg:text-sm">
                          <span className="font-semibold text-ink-1000">{recycler.score.average.toFixed(1)}</span> ·{' '}
                          {countLabel(recycler.score.count)}
                        </p>
                      </>
                    ) : (
                      <p className="text-[11px] text-ink-500 lg:text-sm">No reviews yet</p>
                    )}
                  </div>
                </div>

                {/* Price, and how soon you're paid */}
                <div className="flex flex-col items-center justify-center border-r border-ink-200 px-1.5 py-5 text-center lg:contents">
                  <p className="text-xl font-bold tracking-tight text-ink-1000 min-[390px]:text-[1.625rem] lg:order-5 lg:text-left lg:text-2xl">
                    {pounds(offer.price)}
                  </p>
                  <p className="mt-1 text-[11px] font-medium leading-tight text-ink-600 lg:hidden">{payText(recycler.offer)}</p>
                  <div className="hidden lg:order-4 lg:block">
                    <p className="font-semibold text-ink-1000">{getPaid(recycler.offer)}</p>
                    {held ? <p className="mt-0.5 text-xs text-ink-600">Price held {held} days</p> : null}
                  </div>
                </div>

                {/* Sell */}
                <div className="flex items-center justify-center px-2 py-5 lg:order-6 lg:p-0">
                  <button
                    type="button"
                    onClick={() => onSell(offer)}
                    disabled={checking !== null}
                    data-sell={best ? '' : undefined}
                    aria-label={`Sell to ${recycler.name} for ${pounds(offer.price)}`}
                    className="btn-accent w-full whitespace-nowrap px-2 py-3 text-sm min-[390px]:px-3 min-[390px]:text-[0.9375rem] lg:px-5"
                  >
                    {checking === recycler.id && <Loader2 aria-hidden="true" className="h-4 w-4 animate-spin" />}
                    Sell now
                  </button>
                </div>

                {/* Postage: a line under the card on phones, a column of ticks on wide screens */}
                <ul className="col-span-3 flex flex-wrap justify-center gap-x-4 gap-y-1 border-t border-ink-200 px-3 py-3 text-xs text-ink-700 lg:order-3 lg:col-span-1 lg:block lg:space-y-1.5 lg:border-0 lg:p-0 lg:text-sm">
                  {[...lines, ...(held ? [`Price held ${held} days`] : [])].map((line, index) => (
                    <li key={line} className={`flex items-center gap-1.5 ${index >= lines.length ? 'lg:hidden' : ''}`}>
                      <Check aria-hidden="true" className="h-3.5 w-3.5 flex-shrink-0 text-brand-700 lg:h-4 lg:w-4" />
                      {line}
                    </li>
                  ))}
                </ul>

                {grading.own && (
                  <p className="col-span-3 border-t border-ink-200 px-4 py-3 text-xs leading-relaxed text-ink-600 lg:order-last lg:col-span-full lg:px-0 lg:pb-0">
                    <span className="font-semibold text-ink-1000">
                      What {recycler.name} counts as {condition.toLowerCase()}:
                    </span>{' '}
                    {grading.text}
                  </p>
                )}
              </li>
            );
          })}
        </ol>
      </div>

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
