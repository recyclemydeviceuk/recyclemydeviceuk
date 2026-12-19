import { ChevronLeft, Loader2 } from 'lucide-react';
import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Breadcrumbs from '../components/Breadcrumbs';
import FaqList, { FaqItem } from '../components/FaqList';
import Footer from '../components/Footer';
import Header from '../components/Header';
import ConditionNote from '../components/phone/ConditionNote';
import OfferCard from '../components/phone/OfferCard';
import OptionGroup from '../components/phone/OptionGroup';
import { conditionIcon, networkIcon, storageIcon } from '../components/phone/OptionIcons';
import PhoneStage from '../components/phone/PhoneStage';
import RollingPrice from '../components/phone/RollingPrice';
import PhoneTile from '../components/PhoneTile';
import PhoneValue, { phoneFaqs } from '../components/PhoneValue';
import ReviewsWidget from '../components/ReviewsWidget';
import { useCart } from '../contexts/CartContext';
import Seo, { Crumb } from '../seo/Seo';
import { brandPath, PhoneGroup, phonePath, shortName, withArticle } from '../seo/phones';
import { bestPrice, CONDITIONS, offersFor, pounds, topPrice, UNLOCKED } from '../seo/prices';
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
  const [recyclerId, setRecyclerId] = useState<string | null>(null);
  const [checking, setChecking] = useState(false);
  const [readingTerms, setReadingTerms] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [sellInView, setSellInView] = useState(true);
  const card = useRef<HTMLDivElement>(null);
  const mounted = useRef(true);

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);

  const offers = offersFor(list, storage, condition, network);
  const chosen = offers.find(({ recycler }) => recycler.id === recyclerId) || offers[0];
  const canSell = Boolean(chosen);
  const name = shortName(device.name);

  // On a phone the price follows along the bottom until the real button is on screen
  useEffect(() => {
    const button = card.current?.querySelector('[data-sell]');
    if (!button) return setSellInView(true);
    const observer = new IntersectionObserver(([entry]) => setSellInView(entry.isIntersecting || entry.boundingClientRect.top < 0));
    observer.observe(button);
    return () => observer.disconnect();
  }, [canSell]);

  const choose = (setter: (value: string) => void) => (value: string) => {
    setNotice(null);
    setter(value);
  };

  // The page may open with prices from when it was built, so confirm today's price before checkout.
  const sell = async () => {
    if (!chosen) return;
    setNotice(null);
    setChecking(true);
    try {
      const live = await getLivePrices();
      if (!mounted.current) return;
      const current = offersFor(live[device._id], storage, condition, network).find(
        ({ recycler }) => recycler.id === chosen.recycler.id,
      );
      if (!current) {
        setNotice(`${chosen.recycler.name} isn’t buying this one right now. Please pick another offer.`);
        return;
      }
      if (current.price !== chosen.price) {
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
      if (mounted.current) setChecking(false);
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

        <div className="mt-2 grid sm:mt-4 lg:grid-cols-[minmax(0,1fr),23rem]">
          {/* The phone, standing behind the choices as if it were in a slot */}
          <div className="relative h-[26rem] overflow-hidden rounded-4xl bg-brand sm:h-[31rem] lg:col-span-full lg:row-start-1 lg:h-full lg:min-h-[29rem] lg:rounded-5xl">
            <h1 className="relative z-10 px-6 pt-7 text-4xl font-bold leading-[1.02] tracking-tight text-ink-1000 sm:px-10 sm:pt-10 sm:text-5xl lg:max-w-[18rem] xl:max-w-[22rem] xl:text-6xl">
              <span className="block text-white">Sell your</span> {name}
            </h1>
            <div className="absolute inset-x-0 bottom-0 h-[17rem] sm:h-[21rem] lg:left-[15rem] lg:right-[24rem] lg:h-[27rem]">
              <PhoneStage name={device.name} image={device.image} choice={`${storage} ${network} ${condition}`} />
            </div>
          </div>

          <div className="relative z-10 mx-3 -mt-10 grid divide-y divide-ink-200 rounded-4xl border border-ink-200 bg-white shadow-soft sm:mx-6 lg:col-span-full lg:row-start-2 lg:grid-cols-3 lg:divide-x lg:divide-y-0">
            {storageOptions.length > 0 && (
              <OptionGroup title="Storage" options={storageOptions} value={storage} onChange={choose(setStorage)} columns={4} icon={storageIcon} />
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
              columns={3}
              icon={networkIcon}
            />
            <OptionGroup
              title="Condition"
              note={<ConditionNote key={`${condition} ${chosen?.recycler.id}`} condition={condition} recycler={chosen?.recycler} onReadTerms={() => setReadingTerms(true)} />}
              options={conditionOptions}
              value={condition}
              onChange={choose(setCondition)}
              columns={4}
              icon={conditionIcon}
              detail={(option) => {
                const price = offersFor(list, storage, option, network)[0]?.price;
                return price ? pounds(price) : 'No offers';
              }}
            />
          </div>

          <div
            ref={card}
            className="relative z-10 mx-3 mt-4 self-center rounded-4xl border border-ink-200 bg-white p-6 sm:mx-6 lg:col-start-2 lg:row-start-1 lg:mb-16 lg:ml-0 lg:mt-6 lg:border-0 lg:shadow-lift"
          >
            <OfferCard offers={offers} chosen={chosen} onChoose={choose(setRecyclerId)} onSell={sell} checking={checking} notice={notice} />
          </div>
          {readingTerms && chosen && (
            <Suspense fallback={null}>
              <TermsModal recyclerId={chosen.recycler.id} name={chosen.recycler.name} onClose={() => setReadingTerms(false)} />
            </Suspense>
          )}
        </div>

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

      {chosen && (
        <div
          className={`fixed inset-x-0 bottom-0 z-40 flex items-center justify-between gap-4 border-t border-ink-200 bg-white px-5 py-3 transition-all duration-300 lg:hidden ${
            sellInView ? 'invisible translate-y-full' : ''
          }`}
        >
          <p className="text-4xl font-bold tracking-tighter text-ink-1000">
            <RollingPrice value={chosen.price} />
          </p>
          <button type="button" onClick={sell} disabled={checking} className="btn-accent px-8 py-3.5 text-base">
            {checking && <Loader2 aria-hidden="true" className="h-5 w-5 animate-spin" />}
            Sell now
          </button>
        </div>
      )}
    </div>
  );
}
