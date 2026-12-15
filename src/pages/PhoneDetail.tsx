import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Check, Landmark, Loader2, ShieldCheck, Star, Trophy, Truck } from 'lucide-react';
import Breadcrumbs from '../components/Breadcrumbs';
import FaqList from '../components/FaqList';
import Footer from '../components/Footer';
import Header from '../components/Header';
import PhoneTile from '../components/PhoneTile';
import PhoneValue, { phoneFaqs } from '../components/PhoneValue';
import { useCart } from '../contexts/CartContext';
import { deviceImage, onDeviceImageError } from '../data/deviceImages';
import Seo, { Crumb } from '../seo/Seo';
import { brandPath, PhoneGroup, phonePath, shortName } from '../seo/phones';
import { CONDITION_MEANING, Condition, Offer, offersFor, topPrice } from '../seo/prices';
import { customerAPI } from '../services/api';
import { ApiResult } from '../services/apiTypes';
import { CatalogueDevice } from '../services/catalogue';
import { AllPrices, getLivePrices } from '../services/livePrices';

interface PhoneDetailProps {
  device: CatalogueDevice;
  prices: AllPrices;
  related: CatalogueDevice[];
  series: PhoneGroup | null;
  brand: PhoneGroup | null;
}

interface Rating {
  rating: number;
  count: number;
}

const DEFAULT_CONDITIONS = ['Excellent', 'Good', 'Fair', 'Poor'];

const initials = (name: string) =>
  name
    .split(' ')
    .map((word) => word[0])
    .join('')
    .substring(0, 2)
    .toUpperCase();

function Stars({ rating }: { rating: number }) {
  return (
    <span className="flex items-center gap-0.5" role="img" aria-label={`${rating} out of 5`}>
      {[1, 2, 3, 4, 5].map((star) => (
        <Star
          key={star}
          className={`h-3.5 w-3.5 ${star <= Math.round(rating) ? 'fill-brand text-brand' : 'fill-ink-200 text-ink-200'}`}
        />
      ))}
    </span>
  );
}

/** Approved review scores, one request per recycler. */
function useRatings(recyclerIds: string[]) {
  const [ratings, setRatings] = useState<Record<string, Rating>>({});
  const key = recyclerIds.join(',');

  useEffect(() => {
    let cancelled = false;
    key
      .split(',')
      .filter(Boolean)
      .forEach(async (id) => {
        try {
          const response = (await customerAPI.reviews.getByRecycler(id)) as unknown as ApiResult<{
            reviews?: { rating: number; status: string }[];
          }>;
          const approved = (response.data?.reviews || []).filter((review) => review.status === 'approved');
          if (cancelled || approved.length === 0) return;
          const average = approved.reduce((sum, review) => sum + review.rating, 0) / approved.length;
          setRatings((current) => ({
            ...current,
            [id]: { rating: Math.round(average * 10) / 10, count: approved.length },
          }));
        } catch {
          // No rating shown if the reviews cannot be loaded
        }
      });
    return () => {
      cancelled = true;
    };
  }, [key]);

  return ratings;
}

export default function PhoneDetail({ device, prices, related, series, brand }: PhoneDetailProps) {
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const list = prices[device._id] || [];
  const storageOptions = device.storageOptions || [];
  const conditionOptions = device.conditionOptions?.length ? device.conditionOptions : DEFAULT_CONDITIONS;

  const [storage, setStorage] = useState(storageOptions[0] || '');
  const [condition, setCondition] = useState('Good');
  const [checking, setChecking] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const mounted = useRef(true);

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);

  const ratings = useRatings(list.map((recycler) => recycler.id));
  const offers = offersFor(list, storage, condition);
  const bestOffer = offers[0];
  const name = shortName(device.name);
  const recyclerNames = list.map((recycler) => recycler.name);

  const choose = (setter: (value: string) => void) => (value: string) => {
    setNotice(null);
    setter(value);
  };

  // The page may open with prices from when it was built, so confirm today's price before checkout.
  const handleSellNow = async (offer: Offer) => {
    setNotice(null);
    setChecking(offer.recycler.id);
    try {
      const live = await getLivePrices();
      if (!mounted.current) return;
      const current = offersFor(live[device._id], storage, condition).find(
        (candidate) => candidate.recycler.id === offer.recycler.id,
      );
      if (!current) {
        setNotice(`${offer.recycler.name} isn’t buying this one right now. Please pick another offer.`);
        return;
      }
      if (current.price !== offer.price) {
        setNotice('That price has just been updated. Please check it and press Sell Now again.');
        return;
      }
      addToCart({
        deviceId: device._id,
        deviceName: device.name,
        deviceImage: device.image,
        recyclerId: current.recycler.id,
        recyclerName: current.recycler.name,
        recyclerLogo: current.recycler.logo,
        recyclerCity: '',
        price: current.price,
        storage,
        condition,
        network: 'Unlocked',
      });
      navigate('/checkout');
    } catch {
      if (mounted.current) setNotice('We couldn’t confirm today’s price. Please check your connection and try again.');
    } finally {
      if (mounted.current) setChecking(null);
    }
  };

  const crumbs: Crumb[] = [
    { name: 'Home', path: '/' },
    { name: 'Sell Your Phone', path: '/sell-your-phone' },
    ...(brand ? [{ name: brand.name, path: brandPath(brand.brand) }] : []),
    ...(series ? [{ name: shortName(series.name), path: `/sell/${series.slug}` }] : []),
    { name, path: phonePath(device) },
  ];

  const storageRange =
    storageOptions.length > 1
      ? `${storageOptions[0]} to ${storageOptions[storageOptions.length - 1]}`
      : storageOptions[0] || 'every size';

  const renderLogo = (offer: Offer) => (
    <span className="flex h-12 w-12 flex-shrink-0 items-center justify-center overflow-hidden rounded-full border border-ink-200 bg-white">
      {offer.recycler.logo ? (
        <img src={offer.recycler.logo} alt="" className="h-full w-full object-contain" />
      ) : (
        <span className="text-sm font-bold text-ink-1000">{initials(offer.recycler.name)}</span>
      )}
    </span>
  );

  const renderRating = (offer: Offer) => {
    const score = ratings[offer.recycler.id];
    return score ? (
      <span className="flex items-center gap-1.5 text-xs text-ink-600">
        <Stars rating={score.rating} />
        <span className="font-semibold text-ink-1000">{score.rating}</span>
        <span>({score.count})</span>
      </span>
    ) : (
      <span className="text-xs text-ink-500">Verified recycler</span>
    );
  };

  const optionGroup = (label: string, options: string[], selected: string, onSelect: (value: string) => void) => (
    <div role="group" aria-label={label}>
      <p className="mb-2.5 text-sm font-semibold text-ink-1000">{label}</p>
      <div className="flex flex-wrap gap-2">
        {options.map((option) => (
          <button
            key={option}
            type="button"
            onClick={() => onSelect(option)}
            className={`pill min-w-[4.5rem] ${selected === option ? 'pill-on' : 'pill-off'}`}
            aria-pressed={selected === option}
          >
            {option}
          </button>
        ))}
      </div>
    </div>
  );

  const sellButton = (offer: Offer, className: string) => (
    <button type="button" onClick={() => handleSellNow(offer)} disabled={checking !== null} className={className}>
      {checking === offer.recycler.id && <Loader2 aria-hidden="true" className="h-4 w-4 animate-spin" />}
      Sell Now
    </button>
  );

  return (
    <div className="min-h-screen bg-white">
      <Seo
        title={`Sell My ${name} | Compare UK Offers`}
        description={`See what your ${device.name} is worth today. Compare offers${
          recyclerNames.length > 1 ? ` from ${recyclerNames.slice(0, 2).join(' and ')}` : ''
        } for ${storageRange}, in any condition, with free postage.`}
        path={phonePath(device)}
        crumbs={crumbs}
      />
      <Header />

      <main className="site-container pt-6 sm:pt-10">
        <div className="mb-6">
          <Breadcrumbs crumbs={crumbs} />
        </div>

        <div className="grid gap-6 lg:grid-cols-[minmax(0,0.9fr),minmax(0,1.1fr)] xl:grid-cols-[minmax(0,0.85fr),minmax(0,1fr),380px] xl:gap-8">
          {/* Product image */}
          <div className="flex aspect-[4/3] items-center justify-center rounded-3xl bg-ink-100 p-3 sm:aspect-square lg:sticky lg:top-28 lg:self-start">
            <img
              src={deviceImage(device.image)}
              alt={device.name}
              width={800}
              height={800}
              fetchPriority="high"
              className="h-full max-h-[520px] w-full object-contain"
              onError={onDeviceImageError}
            />
          </div>

          {/* Title + options */}
          <div>
            {device.brand?.name && <p className="text-sm font-medium text-ink-500">{device.brand.name}</p>}
            <h1 className="mt-1 text-3xl font-bold tracking-tight text-ink-1000 sm:text-4xl">Sell your {name}</h1>
            <p className="mt-2 text-ink-600">Pick your options to see what recyclers will pay today.</p>

            <div className="mt-8 space-y-6">
              {storageOptions.length > 0 && optionGroup('Storage', storageOptions, storage, choose(setStorage))}
              <div>
                {optionGroup('Condition', conditionOptions, condition, choose(setCondition))}
                {CONDITION_MEANING[condition as Condition] && (
                  <p className="mt-3 rounded-xl bg-ink-100 px-4 py-3 text-sm text-ink-700">
                    <span className="font-semibold text-ink-1000">{condition}:</span>{' '}
                    {CONDITION_MEANING[condition as Condition]}
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Highest price offer */}
          <aside className="lg:col-span-2 xl:col-span-1">
            <div className="rounded-3xl border border-ink-200 p-5 sm:p-6 xl:sticky xl:top-28">
              {bestOffer ? (
                <>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-100 px-3 py-1 text-xs font-semibold text-brand-700">
                    <Trophy className="h-3.5 w-3.5" />
                    Highest price offer
                  </span>
                  <div className="mt-5 flex items-center gap-3">
                    {renderLogo(bestOffer)}
                    <div className="min-w-0">
                      <p className="truncate font-bold text-ink-1000">{bestOffer.recycler.name}</p>
                      {renderRating(bestOffer)}
                    </div>
                  </div>
                  <div className="mt-5 flex items-end justify-between gap-3 border-t border-ink-200 pt-5">
                    <div>
                      <p className="text-sm text-ink-500">You&apos;ll get</p>
                      <p className="text-4xl font-bold tracking-tight text-ink-1000">£{Math.round(bestOffer.price)}</p>
                    </div>
                    <p className="text-right text-xs text-ink-500">
                      {storage} · Unlocked
                      <br />
                      {condition} condition
                    </p>
                  </div>
                  {sellButton(bestOffer, 'btn-accent mt-5 w-full py-3.5 text-base')}
                </>
              ) : (
                <div className="py-6 text-center">
                  <p className="font-semibold text-ink-1000">No offers for this combination</p>
                  <p className="mt-1 text-sm text-ink-500">Try another storage size or condition.</p>
                </div>
              )}

              {notice && (
                <p role="status" className="mt-4 rounded-xl bg-ink-100 px-4 py-3 text-sm font-medium text-ink-1000">
                  {notice}
                </p>
              )}

              <ul className="mt-5 space-y-3 border-t border-ink-200 pt-5">
                {[
                  { icon: Truck, title: 'Free postage', text: 'Prepaid label or postage pack' },
                  { icon: ShieldCheck, title: 'Secure and simple', text: 'Paid straight to your bank account' },
                ].map(({ icon: Icon, title, text }) => (
                  <li key={title} className="flex items-center gap-3">
                    <span className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full bg-brand-100 text-brand-700">
                      <Icon className="h-5 w-5" />
                    </span>
                    <span>
                      <span className="block text-sm font-semibold text-ink-1000">{title}</span>
                      <span className="block text-xs text-ink-500">{text}</span>
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </aside>
        </div>

        {/* All offers */}
        <section className="mt-14 sm:mt-20" aria-labelledby="offers-heading">
          <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 id="offers-heading" className="text-2xl font-bold tracking-tight text-ink-1000 sm:text-3xl">
                {name} offers
              </h2>
              <p className="mt-1 text-sm text-ink-600">
                <span className="font-semibold text-ink-1000">{offers.length}</span>{' '}
                {offers.length === 1 ? 'offer' : 'offers'} for {storage}, {condition.toLowerCase()} condition
              </p>
            </div>
            <span className="inline-flex items-center gap-2 rounded-full border border-ink-200 px-3 py-1.5 text-xs font-medium text-ink-600">
              <span className="h-2 w-2 animate-pulse rounded-full bg-brand" />
              Prices updated live
            </span>
          </div>

          {offers.length === 0 ? (
            <div className="rounded-3xl bg-ink-100 px-6 py-16 text-center">
              <p className="text-lg font-semibold text-ink-1000">No offers available</p>
              <p className="mt-1 text-sm text-ink-600">Try another storage size or condition.</p>
            </div>
          ) : (
            <>
              {/* Column headings (desktop) */}
              <div className="hidden grid-cols-[1.4fr,1.6fr,0.8fr,0.9fr,auto] gap-6 px-6 pb-3 text-xs font-semibold uppercase tracking-wide text-ink-500 lg:grid">
                <span>Recycler</span>
                <span>Services</span>
                <span>Postage</span>
                <span>Payment</span>
                <span className="w-[220px] text-right">Price</span>
              </div>

              <div className="space-y-3">
                {offers.map((offer, index) => {
                  const isBest = index === 0;
                  return (
                    <div
                      key={offer.recycler.id}
                      className={`rounded-2xl border p-4 sm:p-5 lg:grid lg:grid-cols-[1.4fr,1.6fr,0.8fr,0.9fr,auto] lg:items-center lg:gap-6 lg:px-6 ${
                        isBest ? 'border-brand bg-brand-50' : 'border-transparent bg-ink-100'
                      }`}
                    >
                      {/* Recycler */}
                      <div className="flex items-center gap-3">
                        {renderLogo(offer)}
                        <div className="min-w-0">
                          <p className="truncate font-bold text-ink-1000">{offer.recycler.name}</p>
                          {renderRating(offer)}
                        </div>
                        {isBest && (
                          <span className="ml-auto rounded-full bg-brand px-2.5 py-1 text-[11px] font-semibold text-white lg:hidden">
                            Best price
                          </span>
                        )}
                      </div>

                      {/* Services */}
                      <div className="mt-3 lg:mt-0">
                        {offer.recycler.usps.length > 0 ? (
                          <ul className="space-y-1">
                            {offer.recycler.usps.slice(0, 2).map((usp) => (
                              <li key={usp} className="flex items-start gap-2 text-sm text-ink-700">
                                <Check className="mt-0.5 h-4 w-4 flex-shrink-0 text-brand-700" />
                                <span className="line-clamp-1">{usp}</span>
                              </li>
                            ))}
                          </ul>
                        ) : (
                          <span className="text-sm text-ink-500">Standard service</span>
                        )}
                      </div>

                      {/* Postage + payment (stacked chips on mobile) */}
                      <div className="mt-3 flex flex-wrap gap-2 lg:contents">
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-xs font-medium text-ink-700 lg:bg-transparent lg:p-0 lg:text-sm">
                          <Truck className="h-3.5 w-3.5 lg:hidden" /> Free
                        </span>
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-xs font-medium text-ink-700 lg:bg-transparent lg:p-0 lg:text-sm">
                          <Landmark className="h-3.5 w-3.5 lg:hidden" /> Bank transfer
                        </span>
                      </div>

                      {/* Price + CTA */}
                      <div className="mt-4 flex items-center justify-between gap-4 border-t border-ink-200 pt-4 lg:mt-0 lg:w-[220px] lg:justify-end lg:border-0 lg:pt-0">
                        <div className="lg:text-right">
                          {isBest && (
                            <p className="hidden text-[11px] font-semibold uppercase tracking-wide text-ink-600 lg:block">
                              Best price
                            </p>
                          )}
                          <p className="text-2xl font-bold tracking-tight text-ink-1000">£{Math.round(offer.price)}</p>
                        </div>
                        {sellButton(offer, isBest ? 'btn-accent px-5 py-2.5' : 'btn-outline px-5 py-2.5')}
                      </div>
                    </div>
                  );
                })}
              </div>
            </>
          )}
        </section>

        <PhoneValue device={device} list={list} />

        {related.length > 0 && (
          <section className="mt-16 sm:mt-24" aria-labelledby="related-phones">
            <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
              <h2 id="related-phones" className="section-title">
                Is it one of these instead?
              </h2>
              {series && (
                <Link to={`/sell/${series.slug}`} className="link-underline text-sm">
                  See the whole {shortName(series.name)}
                </Link>
              )}
            </div>
            <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
              {related.slice(0, 4).map((phone) => (
                <PhoneTile key={phone._id} device={phone} price={topPrice(prices[phone._id])} />
              ))}
            </div>
          </section>
        )}

        <section className="mt-16 sm:mt-24" aria-labelledby="phone-faqs">
          <h2 id="phone-faqs" className="section-title mb-8">
            Selling your {name}: common questions
          </h2>
          <FaqList faqs={phoneFaqs(device, list)} />
        </section>
      </main>

      <Footer />
    </div>
  );
}
