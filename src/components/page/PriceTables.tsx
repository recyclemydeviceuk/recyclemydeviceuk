import { Link } from 'react-router-dom';
import { payText, returnLabel } from '../../data/offer';
import { phonePath, shortName } from '../../seo/phones';
import { bestPrice, CONDITIONS, offersFor, pounds, USUAL_CONDITION } from '../../seo/prices';
import { RecyclerSummary } from '../../seo/recyclers';
import { CatalogueDevice } from '../../services/catalogue';
import { AllPrices } from '../../services/livePrices';
import { countLabel } from '../../services/reviews';
import Stars from '../Stars';

// "relative" keeps the labels for screen readers inside, so they can't widen the page
const FRAME = 'relative overflow-x-auto rounded-3xl border border-ink-200';
const HEAD_ROW = 'border-b border-ink-200 bg-ink-100 text-sm text-ink-1000';
const ROW = 'border-b border-ink-200 last:border-0';

function PhoneCell({ phone }: { phone: CatalogueDevice }) {
  return (
    <th scope="row" className="px-5 py-4 font-normal">
      <Link to={phonePath(phone)} className="font-bold text-ink-1000 hover:text-brand-700">
        {shortName(phone.name)}
      </Link>
      <span className="ml-2 text-sm text-ink-500">{phone.storageOptions?.[0]}</span>
    </th>
  );
}

/** The best offer for each phone in each condition, for its smallest size. */
export function ConditionPrices({ phones, prices, caption }: { phones: CatalogueDevice[]; prices: AllPrices; caption: string }) {
  return (
    <div className={FRAME}>
      <table className="w-full min-w-[640px] text-left">
        <caption className="sr-only">{caption}</caption>
        <thead>
          <tr className={HEAD_ROW}>
            <th scope="col" className="px-5 py-4 font-semibold">
              Model
            </th>
            {CONDITIONS.map((condition) => (
              <th key={condition} scope="col" className="px-3 py-4 text-right font-semibold last:pr-5">
                {condition}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {phones.map((phone) => (
            <tr key={phone._id} className={ROW}>
              <PhoneCell phone={phone} />
              {CONDITIONS.map((condition) => {
                const best = bestPrice(prices[phone._id], phone.storageOptions?.[0], condition);
                return (
                  <td key={condition} className="px-3 py-4 text-right font-bold text-ink-1000 last:pr-5">
                    {best ? pounds(best.price) : '–'}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** What each recycler pays for each phone, smallest size in working condition. The highest is green. */
export function RecyclerPrices({ phones, prices }: { phones: CatalogueDevice[]; prices: AllPrices }) {
  const rows = phones
    .map((phone) => ({ phone, offers: offersFor(prices[phone._id], phone.storageOptions?.[0], USUAL_CONDITION) }))
    .filter(({ offers }) => offers.length > 0);
  const recyclers = [...new Map(rows.flatMap(({ offers }) => offers.map(({ recycler }) => [recycler.id, recycler.name] as const)))].sort((a, b) => a[1].localeCompare(b[1]));
  if (rows.length === 0) return null;

  return (
    <div className={FRAME}>
      <table className="w-full text-left" style={{ minWidth: 220 + recyclers.length * 140 }}>
        <caption className="sr-only">What each recycler pays today, for the smallest storage size in working condition</caption>
        <thead>
          <tr className={HEAD_ROW}>
            <th scope="col" className="px-5 py-4 font-semibold">
              Model
            </th>
            {recyclers.map(([id, name]) => (
              <th key={id} scope="col" className="px-3 py-4 text-right font-semibold last:pr-5">
                {name}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map(({ phone, offers }) => (
            <tr key={phone._id} className={ROW}>
              <PhoneCell phone={phone} />
              {recyclers.map(([id]) => {
                const offer = offers.find(({ recycler }) => recycler.id === id);
                const best = offer && offer.price === offers[0].price;
                return (
                  <td key={id} className={`px-3 py-4 text-right font-bold last:pr-5 ${best ? 'text-brand-700' : 'text-ink-1000'}`}>
                    {offer ? pounds(offer.price) : '–'}
                    {best && <span className="sr-only"> (highest)</span>}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** Recyclers side by side: reviews, payment, returns and how often each one pays the most. */
export function RecyclerComparison({ recyclers }: { recyclers: RecyclerSummary[] }) {
  if (recyclers.length === 0) return null;
  return (
    <div className={FRAME}>
      <table className="w-full min-w-[680px] text-left">
        <caption className="sr-only">Recyclers compared on price, reviews, payment and returns</caption>
        <thead>
          <tr className={HEAD_ROW}>
            {['Recycler', 'Pays the most for', 'Recycle Score', 'Payment', 'Return if re-valued'].map((heading) => (
              <th key={heading} scope="col" className="px-3 py-4 font-semibold first:pl-5 last:pr-5">
                {heading}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {recyclers.map(({ id, name, city, score, offer, phones, best }) => (
            <tr key={id} className={ROW}>
              <th scope="row" className="py-4 pl-5 pr-3 font-normal">
                <span className="block font-bold text-ink-1000">{name}</span>
                {city && <span className="text-sm text-ink-500">{city}</span>}
              </th>
              <td className="px-3 py-4 text-ink-700">
                <span className="font-bold text-ink-1000">{best}</span> of {phones} {phones === 1 ? 'phone' : 'phones'}
              </td>
              <td className="px-3 py-4 text-sm text-ink-700">
                {score ? (
                  <>
                    <Stars rating={score.average} />
                    <span className="mt-0.5 block">
                      {score.average} from {countLabel(score.count)}
                    </span>
                  </>
                ) : (
                  'No reviews yet'
                )}
              </td>
              <td className="px-3 py-4 text-ink-700">{payText(offer).replace(/^Paid (\w)/, (_, letter: string) => letter.toUpperCase())}</td>
              <td className="py-4 pl-3 pr-5 text-ink-700">{returnLabel(offer?.returnFee) || 'Ask before you post'}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
