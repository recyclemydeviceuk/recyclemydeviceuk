import { ChevronLeft, Loader2 } from 'lucide-react';
import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Breadcrumbs from '../components/Breadcrumbs';
import FaqList, { FaqItem } from '../components/FaqList';
import Footer from '../components/Footer';
import Header from '../components/Header';
import ConditionNote from '../components/phone/ConditionNote';
import OffersTable from '../components/phone/OffersTable';
import OptionGroup from '../components/phone/OptionGroup';
import { conditionIcon, networkIcon, storageIcon } from '../components/phone/OptionIcons';
import RollingPrice from '../components/phone/RollingPrice';
import PhoneTile from '../components/PhoneTile';
import PhoneValue, { phoneFaqs } from '../components/PhoneValue';
import ReviewsWidget from '../components/ReviewsWidget';
import { useCart } from '../contexts/CartContext';
import { deviceImage, onDeviceImageError } from '../data/deviceImages';
import Seo, { Crumb } from '../seo/Seo';
import { brandPath, PhoneGroup, phonePath, shortName, withArticle } from '../seo/phones';
import { bestPrice, CONDITIONS, Offer, offersFor, topPrice, UNLOCKED } from '../seo/prices';
import { CatalogueDevice } from '../services/catalogue';
import { AllPrices, getLivePrices } from '../services/livePrices';

const TermsModal = lazy(() => import('../components/TermsModal'));

interface PhoneDetailProps {
  device: CatalogueDevice;
  prices: AllPrices;
  related: CatalogueDevice[];
  series: PhoneGroup | null;
  brand: PhoneGroup | null;
}

const orElse = (options: string[] | undefined, fallback: readonly string[]) => (options?.length ? options : [...fallback]);

/** One phone: describe yours at the top, see what each recycler pays, and sell. */
export default function PhoneDetail({ device, prices, related, series, brand }: PhoneDetailProps) {
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const list = prices[device._id] || [];
  const storageOptions = device.storageOptions || [];
  const conditionOptions = orElse(device.conditionOptions, CONDITIONS);
  const networkOptions = orElse(device.networkOptions, [UNLOCKED]);

  const [storage, setStorage] = useState(storageOptions[0] || '');
  const [network, setNetwork] = useState(networkOptions.includes(UNLOCKED) ? UNLOCKED : networkOptions[0]);
  const [condition, setCondition] = useState(conditionOptions.includes('Good') ? 'Good' : conditionOptions[0]);
  const [checking, setChecking] = useState<string | null>(null);
  const [readingTerms, setReadingTerms] = useState<Offer['recycler'] | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [sellInView, setSellInView] = useState(true);
  const table = useRef<HTMLElement>(null);
  const mounted = useRef(true);

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);

  const offers = offersFor(list, storage, condition, network);
  const best = offers[0];
  const name = shortName(device.name);

  // On a phone the best price follows along the bottom until its own button is on screen
  useEffect(() => {
    const button = table.current?.querySelector('[data-sell]');
    if (!button) return setSellInView(true);
    const observer = new IntersectionObserver(([entry]) => setSellInView(entry.isIntersecting || entry.boundingClientRect.top < 0));
    observer.observe(button);
    return () => observer.disconnect();
  }, [best?.recycler.id]);

  const choose = (setter: (value: string) => void) => (value: string) => {
    setNotice(null);
    setter(value);
  };

  // The page may open with prices from when it was built, so confirm today's price before checkout.
  const sell = async (offer: Offer) => {
    setNotice(null);
    setChecking(offer.recycler.id);
    try {
      const live = await getLivePrices();
      if (!mounted.current) return;
      const current = offersFor(live[device._id], storage, condition, network).find(({ recycler }) => recycler.id === offer.recycler.id);
      if (!current) {
        setNotice(`${offer.recycler.name} isn’t buying this one right now. Please pick another offer.`);
        return;
      }
      if (current.price !== offer.price) {
        setNotice('That price has just been updated. Please check it and press Sell now again.');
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
        network,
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

  const parent = crumbs[crumbs.length - 2];

  const recyclerNames = list.map((recycler) => recycler.name);
  const storageRange =
    storageOptions.length > 1
      ? `${storageOptions[0]} to ${storageOptions[storageOptions.length - 1]}`
      : storageOptions[0] || 'every size';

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

      <main className="site-container pt-4 sm:pt-6">
        <div className="hidden sm:block">
          <Breadcrumbs crumbs={crumbs} />
        </div>
        <Link to={parent.path} className="inline-flex min-h-10 items-center gap-1 text-sm font-medium text-ink-600 sm:hidden">
          <ChevronLeft aria-hidden="true" className="h-4 w-4" />
          {parent.name}
        </Link>

        <div className="mt-3 grid gap-6 sm:mt-5 lg:grid-cols-[minmax(0,0.85fr),minmax(0,1.15fr)] lg:gap-10">
          {/* The phone */}
          <div className="flex aspect-[4/3] items-center justify-center rounded-3xl bg-ink-100 p-6 lg:sticky lg:top-28 lg:aspect-square lg:max-h-[30rem] lg:self-start">
            <img
              src={deviceImage(device.image)}
              alt={device.name}
              width={800}
              height={800}
              fetchPriority="high"
              className="h-full w-full object-contain"
              onError={onDeviceImageError}
            />
          </div>

          {/* What it is, and the choices */}
          <div>
            {device.brand?.name && <p className="text-sm font-medium text-ink-500">{device.brand.name}</p>}
            <h1 className="mt-1 text-3xl font-bold tracking-tight text-ink-1000 sm:text-4xl">Sell your {name}</h1>
            <p className="mt-2 text-ink-600">Pick your options to see what every recycler will pay today.</p>

            <div className="mt-7 space-y-6">
              {storageOptions.length > 0 && (
                <OptionGroup title="Storage" options={storageOptions} value={storage} onChange={choose(setStorage)} icon={storageIcon} />
              )}
              <OptionGroup
                title="Network"
                hint={
                  network === UNLOCKED ? (
                    'Works with any SIM'
                  ) : (
                    <>
                      Locked to {network}.{' '}
                      <Link to="/guides/unlock-your-phone" className="font-semibold text-brand-700 underline underline-offset-2">
                        How to unlock
                      </Link>
                    </>
                  )
                }
                options={networkOptions}
                value={network}
                onChange={choose(setNetwork)}
                icon={networkIcon}
              />
              <OptionGroup
                title="Condition"
                options={conditionOptions}
                value={condition}
                onChange={choose(setCondition)}
                icon={conditionIcon}
                note={
                  <ConditionNote
                    key={`${condition} ${best?.recycler.id}`}
                    condition={condition}
                    recycler={best?.recycler}
                    onReadTerms={() => best && setReadingTerms(best.recycler)}
                  />
                }
              />
            </div>
          </div>
        </div>

        {/* Every offer, highest price first */}
        <section ref={table} className="mt-12 scroll-mt-28 sm:mt-16" aria-labelledby="offers-heading">
          <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 id="offers-heading" className="text-2xl font-bold tracking-tight text-ink-1000 sm:text-3xl">
                {name} offers
              </h2>
              <p className="mt-1 text-sm text-ink-600">
                <span className="font-semibold text-ink-1000">{offers.length}</span> {offers.length === 1 ? 'offer' : 'offers'} for{' '}
                {[storage, network, `${condition.toLowerCase()} condition`].filter(Boolean).join(', ')}
              </p>
            </div>
            <span className="inline-flex items-center gap-2 rounded-full border border-ink-200 px-3 py-1.5 text-xs font-medium text-ink-600">
              <span className="h-2 w-2 rounded-full bg-brand motion-safe:animate-pulse" />
              Prices updated live
            </span>
          </div>

          {notice && (
            <p role="status" className="mb-4 rounded-2xl border border-brand bg-brand-50 px-4 py-3 text-sm font-medium text-ink-1000">
              {notice}
            </p>
          )}

          <OffersTable offers={offers} checking={checking} onSell={sell} onReadTerms={(offer) => setReadingTerms(offer.recycler)} />
        </section>

        {readingTerms && (
          <Suspense fallback={null}>
            <TermsModal recyclerId={readingTerms.id} name={readingTerms.name} onClose={() => setReadingTerms(null)} />
          </Suspense>
        )}

        <ReviewsWidget hideWhenEmpty className="mt-16 sm:mt-24" />

        {related.length > 0 && (
          <section className="mt-16 sm:mt-24" aria-labelledby="related-phones">
            <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
              <h2 id="related-phones" className="section-title">
                Not your phone?
              </h2>
              {series && (
                <Link to={`/sell/${series.slug}`} className="link-underline text-sm">
                  All {shortName(series.name)}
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
          <h2 id="phone-faqs" className="section-title mb-6">
            Questions
          </h2>
          <div className="space-y-3">
            {storageOptions.some((option) => bestPrice(list, option, 'Good')) && (
              <FaqItem question={`How much is ${withArticle(name)} worth?`}>
                <PhoneValue device={device} list={list} />
              </FaqItem>
            )}
            <FaqList faqs={phoneFaqs(device, list)} />
          </div>
        </section>
      </main>

      <Footer />

      {best && (
        <div
          className={`fixed inset-x-0 bottom-0 z-40 flex items-center justify-between gap-4 border-t border-ink-200 bg-white px-5 py-3 transition-all duration-300 lg:hidden ${
            sellInView ? 'invisible translate-y-full' : ''
          }`}
        >
          <div className="min-w-0">
            <p className="truncate text-xs font-medium text-ink-500">Highest price · {best.recycler.name}</p>
            <p className="text-3xl font-bold tracking-tighter text-ink-1000">
              <RollingPrice value={best.price} />
            </p>
          </div>
          <button type="button" onClick={() => sell(best)} disabled={checking !== null} className="btn-accent px-7 py-3.5 text-base">
            {checking === best.recycler.id && <Loader2 aria-hidden="true" className="h-5 w-5 animate-spin" />}
            Sell now
          </button>
        </div>
      )}
    </div>
  );
}
