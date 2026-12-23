import { ChevronDown, Loader2, Search } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Breadcrumbs from '../components/Breadcrumbs';
import FaqList, { FaqItem } from '../components/FaqList';
import Footer from '../components/Footer';
import Header from '../components/Header';
import { Articles, GuideLinks, LinkPills } from '../components/page/Parts';
import AboutPhone from '../components/phone/AboutPhone';
import ConditionNote from '../components/phone/ConditionNote';
import OffersTable from '../components/phone/OffersTable';
import OptionGroup from '../components/phone/OptionGroup';
import { conditionIcon, networkIcon, storageIcon } from '../components/phone/OptionIcons';
import RollingPrice from '../components/phone/RollingPrice';
import { OFFER_SORTS, OfferSort, sortOffers } from '../components/phone/sortOffers';
import PhoneTile from '../components/PhoneTile';
import PhoneValue, { phoneFaqs, phoneValueText } from '../components/PhoneValue';
import ReviewsWidget from '../components/ReviewsWidget';
import { useCart } from '../contexts/CartContext';
import { useOfferTracking } from '../hooks/useOfferTracking';
import { BlogPost } from '../data/blog';
import { deviceImage, onDeviceImageError } from '../data/deviceImages';
import { guidesFor } from '../seo/guides';
import { faqSchema, PhoneDetails } from '../seo/managed';
import Seo, { Crumb } from '../seo/Seo';
import { brandPath, PhoneGroup, phonePath, phoneTitle, shortName, withArticle } from '../seo/phones';
import { bestPrice, CONDITIONS, Offer, offersFor, topPrice, UNLOCKED } from '../seo/prices';
import { OfferList } from '../services/analytics';
import { CatalogueDevice } from '../services/catalogue';
import { AllPrices, getLivePrices } from '../services/livePrices';

interface PhoneDetailProps {
  device: CatalogueDevice;
  prices: AllPrices;
  related: CatalogueDevice[];
  series: PhoneGroup | null;
  brand: PhoneGroup | null;
  /** What the panel says about this phone, once it has loaded. */
  details?: PhoneDetails;
  /** Articles about it. */
  posts?: BlogPost[];
}

const orElse = (options: string[] | undefined, fallback: readonly string[]) => (options?.length ? options : [...fallback]);

/** Where to see how much storage a phone has. */
const storageHelp = (brand = '') =>
  /apple/i.test(brand) ? 'How to find it: Settings > General > About > Capacity' : 'How to find it: open Settings and search for “Storage”';

const plain = (question: string) => question.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();

/** One phone: describe yours at the top, see what each recycler pays, and sell. */
export default function PhoneDetail({ device, prices, related, series, brand, details, posts }: PhoneDetailProps) {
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
  const [notice, setNotice] = useState<string | null>(null);
  const [sellInView, setSellInView] = useState(true);
  const [sort, setSort] = useState<OfferSort>('price');
  const [query, setQuery] = useState('');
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
  const shown = sortOffers(offers, sort);
  const trackSell = useOfferTracking(
    { name: device.name, brand: device.brand?.name, category: device.category, storage, condition, network },
    shown,
    best?.price,
    table,
  );

  const search = (event: React.FormEvent) => {
    event.preventDefault();
    const term = query.trim();
    navigate(term ? `/sell-your-phone?search=${encodeURIComponent(term)}` : '/sell-your-phone');
  };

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
  const sell = async (offer: Offer, from: OfferList = 'offers') => {
    trackSell(offer, from);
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
        deviceSlug: device.slug,
        deviceImage: device.image,
        brand: device.brand?.name,
        category: device.category,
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
    ...(brand ? [{ name: brand.brand, path: brandPath(brand.brand) }] : []),
    { name, path: phonePath(device) },
  ];

  // Questions written in the panel come first, and replace ours when they ask the same thing
  const written = details?.faqs || [];
  const worth = `How much is ${withArticle(name)} worth?`;
  const isWritten = (question: string) => written.some((faq) => plain(faq.question) === plain(question));
  const worthText = isWritten(worth) ? [] : phoneValueText(device, list);
  const faqs = phoneFaqs(device, list).filter(({ question }) => !isWritten(question));

  const recyclerNames = list.map((recycler) => recycler.name);
  const storageRange =
    storageOptions.length > 1
      ? `${storageOptions[0]} to ${storageOptions[storageOptions.length - 1]}`
      : storageOptions[0] || 'every size';

  return (
    <div className="min-h-screen bg-white">
      <Seo
        title={phoneTitle(device.name)}
        description={`See what your ${device.name} is worth today. Compare offers${
          recyclerNames.length > 1 ? ` from ${recyclerNames.slice(0, 2).join(' and ')}` : ''
        } for ${storageRange}, in any condition, with free postage.`}
        path={phonePath(device)}
        crumbs={crumbs}
        own={details?.seo}
        image={device.image ? deviceImage(device.image) : undefined}
        schema={[faqSchema([...written, ...(worthText.length > 0 ? [{ question: worth, answer: worthText.join(' ') }] : []), ...faqs])]}
      />
      <Header />

      <main className="site-container pt-4 sm:pt-6">
        <Breadcrumbs crumbs={crumbs} />

        {/* On phones, a quick way to find another phone */}
        <form onSubmit={search} role="search" className="mt-2 flex gap-2 lg:hidden">
          <label className="flex h-11 min-w-0 flex-1 items-center gap-2 rounded-xl border border-ink-200 bg-white px-3.5 focus-within:border-brand">
            <Search aria-hidden="true" className="h-4 w-4 flex-shrink-0 text-ink-500" />
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search e.g. iPhone 15"
              aria-label="Search for another phone"
              className="w-full min-w-0 bg-transparent text-base text-ink-1000 outline-none placeholder:text-ink-500"
            />
          </label>
          <button type="submit" className="btn-accent h-11 px-5 py-0">
            Search
          </button>
        </form>

        <h1 className="mt-5 text-[1.75rem] font-bold leading-tight tracking-tight text-ink-1000 sm:text-4xl lg:mt-4 lg:text-[2.75rem]">
          {details?.heading || device.heading || `Sell your ${name}`}
        </h1>

        {/* The phone and its options: one centred card on phones, three columns on wide screens */}
        <div className="mt-5 rounded-2xl border border-ink-200 bg-ink-50 px-4 py-6 sm:px-6 lg:mt-6 lg:grid lg:grid-cols-[minmax(0,10rem),minmax(0,1fr),minmax(0,1.2fr)] lg:items-start lg:gap-8 lg:p-8 xl:grid-cols-[minmax(0,13rem),minmax(0,1fr),minmax(0,1.2fr)] xl:gap-12">
          <div className="mx-auto h-40 w-full max-w-[12rem] lg:h-72 lg:max-w-none">
            <img
              src={deviceImage(device.image)}
              alt={device.imageAlt || device.name}
              width={800}
              height={800}
              fetchPriority="high"
              className="h-full w-full object-contain"
              onError={onDeviceImageError}
            />
          </div>

          <div className="mt-6 space-y-6 lg:mt-0 lg:space-y-8">
            {storageOptions.length > 0 && (
              <OptionGroup
                title="Capacity"
                help={storageHelp(device.brand?.name)}
                options={storageOptions}
                value={storage}
                onChange={choose(setStorage)}
                icon={storageIcon}
              />
            )}
            <OptionGroup
              title="Network"
              control="select"
              options={networkOptions}
              value={network}
              onChange={choose(setNetwork)}
              icon={networkIcon}
              note={
                <p className="mt-2 text-xs text-ink-600 lg:text-sm">
                  {network === UNLOCKED ? (
                    'Unlocked phones work with any SIM.'
                  ) : (
                    <>
                      Locked to {network}.{' '}
                      <Link to="/guides/unlock-your-phone" className="font-semibold text-brand-700 underline underline-offset-2">
                        How to unlock
                      </Link>
                    </>
                  )}
                </p>
              }
            />
          </div>

          <div className="mt-6 lg:mt-0">
            <OptionGroup
              title="Condition"
              control="select-on-phones"
              options={conditionOptions}
              value={condition}
              onChange={choose(setCondition)}
              icon={conditionIcon}
              note={<ConditionNote condition={condition} />}
            />
          </div>
        </div>

        {/* Every offer, highest price first */}
        <section ref={table} className="mt-10 scroll-mt-28 lg:mt-14" aria-labelledby="offers-heading">
          <div className="mb-4 flex flex-wrap items-end justify-between gap-3 lg:mb-5">
            <div>
              <h2 id="offers-heading" className="text-xl font-bold tracking-tight text-ink-1000 sm:text-2xl">
                {offers.length > 0 ? `${offers.length} ${offers.length === 1 ? 'offer' : 'offers'} for your ${name}` : `${name} offers`}
              </h2>
              <p className="mt-1 flex items-center gap-2 text-sm text-ink-600">
                <span className="h-2 w-2 flex-shrink-0 rounded-full bg-brand motion-safe:animate-pulse" />
                Live prices for {[storage, network, `${condition.toLowerCase()} condition`].filter(Boolean).join(', ')}
              </p>
            </div>
            {offers.length > 1 && (
              <label className="flex items-center gap-2 text-sm font-medium text-ink-600">
                Sort by
                <span className="relative">
                  <select
                    value={sort}
                    onChange={(event) => setSort(event.target.value as OfferSort)}
                    className="h-11 cursor-pointer appearance-none rounded-xl border border-ink-200 bg-white pl-3.5 pr-9 text-base font-semibold text-ink-1000 hover:border-brand focus:border-brand focus:outline-none focus:ring-4 focus:ring-brand-100 lg:h-10 lg:text-sm"
                  >
                    {Object.entries(OFFER_SORTS).map(([key, label]) => (
                      <option key={key} value={key}>
                        {label}
                      </option>
                    ))}
                  </select>
                  <ChevronDown aria-hidden="true" className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-600" />
                </span>
              </label>
            )}
          </div>

          {notice && (
            <p role="status" className="mb-4 rounded-2xl border border-brand bg-brand-50 px-4 py-3 text-sm font-medium text-ink-1000">
              {notice}
            </p>
          )}

          <OffersTable unpriced={topPrice(list) > 0 ? undefined : name} offers={shown} bestId={best?.recycler.id} checking={checking} onSell={(offer) => sell(offer)} condition={condition} />
        </section>

        <ReviewsWidget className="mt-16 sm:mt-24" />

        <AboutPhone name={name} details={details} />

        {related.length > 0 && (
          <section className="mt-16 sm:mt-24" aria-labelledby="related-phones">
            <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
              <h2 id="related-phones" className="section-title">
                Similar phones to sell
              </h2>
              {series && (
                <Link to={`/sell/${series.slug}`} className="link-underline text-sm">
                  All {shortName(series.name)}
                </Link>
              )}
            </div>
            <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
              {related.map((phone) => (
                <PhoneTile key={phone._id} device={phone} price={topPrice(prices[phone._id])} />
              ))}
            </div>
          </section>
        )}

        <GuideLinks id="phone-guides" title={`${brand ? shortName(brand.name) : 'Phone'} guides`} guides={guidesFor(device.brand?.name)} />
        <Articles id="phone-articles" title="Helpful articles" posts={posts} />

        <section className="mt-16 sm:mt-24" aria-labelledby="phone-faqs">
          <h2 id="phone-faqs" className="section-title mb-6">
            Questions
          </h2>
          <div className="space-y-3">
            {written.length > 0 && <FaqList faqs={written} />}
            {!isWritten(worth) && storageOptions.some((option) => bestPrice(list, option, 'Good')) && (
              <FaqItem question={worth}>
                <PhoneValue device={device} list={list} />
              </FaqItem>
            )}
            <FaqList faqs={faqs} />
          </div>
        </section>

        <LinkPills id="phone-links" title="Useful links" links={details?.links} />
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
          <button type="button" onClick={() => sell(best, 'bar')} disabled={checking !== null} className="btn-accent px-7 py-3.5 text-base">
            {checking === best.recycler.id && <Loader2 aria-hidden="true" className="h-5 w-5 animate-spin" />}
            Sell now
          </button>
        </div>
      )}
    </div>
  );
}
