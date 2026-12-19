import { Loader2 } from 'lucide-react';
import { lazy, Suspense, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { offerFacts, paidLabel } from '../../data/offer';
import { Offer, pounds } from '../../seo/prices';
import Stars from '../Stars';
import RollingPrice from './RollingPrice';

const TermsModal = lazy(() => import('../TermsModal'));

const SHOWN = 3;

const initials = (name: string) =>
  name
    .split(' ')
    .map((word) => word[0])
    .join('')
    .substring(0, 2)
    .toUpperCase();

/** The recycler's logo, or its initials if there's no logo or it won't load. */
function Logo({ name, src }: { name: string; src: string }) {
  const [failed, setFailed] = useState(false);
  return (
    <span className="flex h-8 w-8 flex-shrink-0 items-center justify-center overflow-hidden rounded-full bg-white ring-1 ring-ink-200">
      {src && !failed ? (
        <img
          src={src}
          alt=""
          // A prerendered logo can fail before the page's code starts, so check once it's attached too
          ref={(img) => img?.complete && img.naturalWidth === 0 && setFailed(true)}
          onError={() => setFailed(true)}
          className="h-full w-full object-contain" />
      ) : (
        <span className="text-[10px] font-bold text-ink-1000">{initials(name)}</span>
      )}
    </span>
  );
}

const useLayout = typeof window === 'undefined' ? useEffect : useLayoutEffect;

/** When the order changes, each recycler glides from its old place to its new one. */
function useGlide(order: string) {
  const list = useRef<HTMLDivElement>(null);
  const places = useRef(new Map<string, number>());

  useLayout(() => {
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const next = new Map<string, number>();
    list.current?.querySelectorAll<HTMLElement>('[data-lane]').forEach((lane) => {
      const id = lane.dataset.lane!;
      const before = places.current.get(id);
      next.set(id, lane.offsetTop);
      if (still || before === undefined || before === lane.offsetTop) return;
      lane.animate([{ transform: `translateY(${before - lane.offsetTop}px)` }, { transform: 'none' }], {
        duration: 450,
        easing: 'cubic-bezier(0.2, 0.8, 0.2, 1)',
      });
    });
    places.current = next;
  }, [order]);

  return list;
}

interface OfferCardProps {
  /** Best first. */
  offers: Offer[];
  chosen: Offer | undefined;
  onChoose: (recyclerId: string) => void;
  onSell: () => void;
  checking: boolean;
  notice: string | null;
}

/** The price, and every recycler's offer, best first. */
export default function OfferCard({ offers, chosen, onChoose, onSell, checking, notice }: OfferCardProps) {
  const [all, setAll] = useState(false);
  const [reading, setReading] = useState(false);
  const shown = all ? offers : offers.slice(0, SHOWN);
  const list = useGlide(shown.map(({ recycler }) => recycler.id).join());
  const best = offers[0];

  if (!chosen) {
    return (
      <div className="flex min-h-72 flex-col items-center justify-center text-center">
        <p className="text-xl font-bold text-ink-1000">No offers for this one</p>
        <p className="mt-1 text-sm text-ink-600">Try another size, network or condition.</p>
      </div>
    );
  }

  const behind = Math.round(best.price) - Math.round(chosen.price);
  const facts = offerFacts(chosen.recycler.offer).map(([label, value]): [string, string] => [label === 'Return if re-valued' ? 'Returns' : label, value]);

  return (
    <>
      <p role="status" className="text-sm font-medium text-ink-600">
        {behind > 0 ? `${pounds(behind)} less than the best offer` : 'Best offer today'}
      </p>
      <p className="mt-1 text-6xl font-bold tracking-tighter text-ink-1000 sm:text-7xl">
        <RollingPrice value={chosen.price} />
      </p>

      <div ref={list} role="radiogroup" aria-label="Recycler" className="relative mt-5 space-y-2">
        {shown.map(({ recycler, price }) => (
          <label
            key={recycler.id}
            data-lane={recycler.id}
            className="relative flex h-14 cursor-pointer items-center gap-3 rounded-2xl bg-white px-3 ring-1 ring-inset ring-ink-200 transition hover:ring-ink-400 has-[:checked]:bg-brand-50 has-[:checked]:ring-2 has-[:checked]:ring-brand has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-brand"
          >
            <input
              type="radio"
              name="recycler"
              value={recycler.id}
              checked={recycler.id === chosen.recycler.id}
              onChange={() => onChoose(recycler.id)}
              className="sr-only"
            />
            <Logo name={recycler.name} src={recycler.logo} />
            <span className="min-w-0 flex-1">
              <span className="block truncate text-sm font-semibold text-ink-1000">{recycler.name}</span>
              {(recycler.score || recycler.offer?.payPeriod) && (
                <span className="flex items-center gap-1 truncate text-xs text-ink-600">
                  {recycler.score && (
                    <>
                      <Stars rating={recycler.score.average} size="h-3 w-3" />
                      {recycler.score.average.toFixed(1)}
                    </>
                  )}
                  {recycler.score && recycler.offer?.payPeriod && <span aria-hidden="true">·</span>}
                  {paidLabel(recycler.offer?.payPeriod)}
                </span>
              )}
            </span>
            <span className="font-bold tabular-nums text-ink-1000">{pounds(price)}</span>
          </label>
        ))}
      </div>
      {offers.length > SHOWN && !all && (
        <button type="button" onClick={() => setAll(true)} className="link-underline mt-3 text-sm">
          See all {offers.length} offers
        </button>
      )}

      <div className="mt-4 rounded-2xl bg-ink-100 px-4 py-3">
        {facts.length > 0 && (
          <dl className="grid grid-cols-3 gap-2">
            {facts.map(([label, value]) => (
              <div key={label} className="min-w-0">
                <dt className="truncate text-[11px] font-medium text-ink-500">{label}</dt>
                <dd className="text-sm font-semibold text-ink-1000">{value}</dd>
              </div>
            ))}
          </dl>
        )}
        <button type="button" onClick={() => setReading(true)} className={`text-sm font-semibold text-brand-700 underline underline-offset-2 hover:text-brand-800 ${facts.length ? 'mt-2' : ''}`}>
          {chosen.recycler.name}’s terms
        </button>
      </div>
      {reading && (
        <Suspense fallback={null}>
          <TermsModal recyclerId={chosen.recycler.id} name={chosen.recycler.name} onClose={() => setReading(false)} />
        </Suspense>
      )}

      <button type="button" data-sell onClick={onSell} disabled={checking} className="btn-accent mt-5 w-full py-4 text-base">
        {checking && <Loader2 aria-hidden="true" className="h-5 w-5 animate-spin" />}
        Sell now
      </button>
      <p role="alert" className={notice ? 'mt-3 text-sm font-medium text-ink-1000' : 'mt-3 text-center text-xs text-ink-600'}>
        {notice || 'Free postage, paid by bank transfer'}
      </p>
    </>
  );
}
