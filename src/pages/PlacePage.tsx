import { ArrowRight, Loader2, MapPin, Search } from 'lucide-react';
import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import Breadcrumbs from '../components/Breadcrumbs';
import FaqList, { Faq } from '../components/FaqList';
import Footer from '../components/Footer';
import Header from '../components/Header';
import PageExtras from '../components/page/PageExtras';
import PageHeading from '../components/page/PageHeading';
import PhoneTile from '../components/PhoneTile';
import Seo from '../seo/Seo';
import { useCurrentPage } from '../seo/pageData';
import {
  AreaPage,
  branchSentence,
  centreSentence,
  HubPage,
  inArea,
  listOf,
  LocalSpot,
  PlaceLink,
  PlacePage as Place,
  placeCrumbs,
  placePath,
  PLACES_PATH,
  placeSeo,
  recyclerSentence,
  spotAddress,
  TownPage,
} from '../seo/places';
import { pounds, topPrice } from '../seo/prices';
import { shortName } from '../seo/phones';
import { absoluteUrl, SITE_URL } from '../seo/site';
import { CatalogueDevice } from '../services/catalogue';
import { AllPrices, useLivePrices } from '../services/livePrices';
import NotFound from './NotFound';
import { picture } from '../data/pictures';

const mapLink = (spot: LocalSpot, kind: string) =>
  `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent([kind, spot[0], spotAddress(spot)].filter(Boolean).join(', '))}`;

const milesText = (miles: number) => (miles < 0.3 ? 'In the centre' : miles === 1 ? '1 mile' : `${miles} miles`);

function Intro({ place, title, text }: { place: Place; title: string; text: string }) {
  return (
    <section className="site-container pt-6">
      <div className="grid overflow-hidden rounded-4xl bg-ink-100 lg:grid-cols-[1.25fr,1fr]">
        <div className="px-6 py-10 sm:px-12 sm:py-14">
          <Breadcrumbs crumbs={placeCrumbs(place)} />
          <h1 className="mt-4 text-3xl font-bold tracking-tight text-ink-1000 sm:text-4xl lg:text-5xl"><PageHeading>{title}</PageHeading></h1>
          <p className="mt-4 max-w-xl leading-relaxed text-ink-600 sm:text-lg">{text}</p>
          <div className="mt-7 flex flex-col gap-3 sm:flex-row">
            <Link to="/sell-your-phone" className="btn-accent">
              Find my phone
            </Link>
            <Link to="/how-it-works" className="btn-outline">
              How it works
            </Link>
          </div>
        </div>
        <img
          {...picture('/images/home/postage-drop-off.webp', '(min-width: 1024px) 540px, 100vw')}
          alt="Red post box on a British street"
          fetchPriority="high"
          className="h-56 w-full object-cover sm:h-72 lg:h-full"
        />
      </div>
    </section>
  );
}

function Phones({ devices, prices, title }: { devices: CatalogueDevice[]; prices: AllPrices; title: string }) {
  if (devices.length === 0) return null;
  return (
    <section className="site-container pt-16 sm:pt-24" aria-labelledby="local-phones">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div className="max-w-2xl">
          <h2 id="local-phones" className="section-title">
            {title}
          </h2>
          <p className="mt-3 text-ink-600 sm:text-lg">
            Today’s best offers for the top storage size in like-new condition. They’re the same wherever you live in the UK.
          </p>
        </div>
        <Link to="/sell-your-phone" className="link-underline text-sm">
          See every phone
        </Link>
      </div>
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        {devices.map((device) => (
          <PhoneTile key={device._id} device={device} price={topPrice(prices[device._id])} />
        ))}
      </div>
    </section>
  );
}

function LinkList({ links }: { links: (PlaceLink & { note?: string })[] }) {
  return (
    <ul className="grid gap-x-6 sm:grid-cols-2 lg:grid-cols-4">
      {links.map(({ slug, name, note }) => (
        <li key={slug} className="border-b border-ink-200">
          <Link
            to={placePath(slug)}
            className="flex min-h-12 items-center justify-between gap-3 py-2 font-medium text-ink-1000 transition-colors hover:text-brand-700"
          >
            {name}
            {note && <span className="whitespace-nowrap text-sm font-normal text-ink-500">{note}</span>}
          </Link>
        </li>
      ))}
    </ul>
  );
}

function Sources({ updated }: { updated?: string }) {
  return (
    <p className="site-container pt-12 text-xs leading-relaxed text-ink-500">
      Branch and recycling centre details ©{' '}
      <a href="https://www.openstreetmap.org/copyright" className="underline hover:text-brand-700">
        OpenStreetMap contributors
      </a>
      . Place data from{' '}
      <a href="https://www.geonames.org/" className="underline hover:text-brand-700">
        GeoNames
      </a>{' '}
      and the Office for National Statistics under the Open Government Licence.
      {updated && ` Checked ${updated}.`} Opening hours change, so check before you travel.
    </p>
  );
}

function townFaqs(town: TownPage, devices: CatalogueDevice[], prices: AllPrices): Faq[] {
  const [branch] = town.branches;
  const [centre] = town.centres;
  const lead = devices.find((device) => topPrice(prices[device._id]) > 0);
  return [
    {
      question: `Is there a shop in ${town.name} where I can sell my phone to you?`,
      answer: `No, we’re online only. You compare offers here, then post the phone for free. From ${town.name}, the closest place to hand it in is the ${branch[0]} Post Office${spotAddress(branch) ? ` at ${spotAddress(branch)}` : ''}.`,
    },
    {
      question: `How much will I get for my phone in ${town.name}?`,
      answer: `It depends on the model, storage and condition, not on where you live.${
        lead ? ` A ${shortName(lead.name)}, for example, fetches up to ${pounds(topPrice(prices[lead._id]))} today.` : ''
      } Search for yours to see each recycler’s price.`,
    },
    {
      question: 'How long does it take to get paid?',
      answer:
        'Most sellers are paid by bank transfer within 1 to 3 working days of their phone arriving and being checked. Keep your proof of postage until the money is in your account.',
    },
    ...(centre
      ? [
          {
            question: `Where can I recycle a broken phone near ${town.name}?`,
            answer: `If nobody will buy it, the nearest council site on our list is ${centre[0]}${spotAddress(centre) ? ` (${spotAddress(centre)})` : ''}, about ${milesText(centre[3]).toLowerCase()} away. Try for a quote first, because phones in poor condition still sell.`,
          },
        ]
      : []),
  ];
}

function Town({ town, devices, prices, updated }: { town: TownPage; devices: CatalogueDevice[]; prices: AllPrices; updated?: string }) {
  const area = town.county || town.region;
  return (
    <>
      <Intro place={town} title={`Sell your phone in ${town.label}`} text={recyclerSentence(town)} />
      <Phones devices={devices} prices={prices} title={`What you could get for your phone in ${town.name}`} />

      <section className="site-container pt-16 sm:pt-24" aria-labelledby="local-branches">
        <div className="mb-8 max-w-3xl">
          <h2 id="local-branches" className="section-title">
            Where to post your phone in {town.name}
          </h2>
          <p className="mt-3 leading-relaxed text-ink-600 sm:text-lg">{branchSentence(town)}</p>
        </div>
        <ul className="grid gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3">
          {town.branches.map((branch) => (
            <li key={`${branch[0]}-${branch[2]}`} className="flex flex-col rounded-3xl bg-ink-100 p-5 sm:p-6">
              <h3 className="text-lg font-bold text-ink-1000">{branch[0]} Post Office</h3>
              <p className="mt-1 text-ink-600">{spotAddress(branch)}</p>
              <p className="mt-4 flex items-center justify-between gap-3 text-sm">
                <span className="text-ink-500">{milesText(branch[3])}</span>
                <a
                  href={mapLink(branch, 'Post Office')}
                  target="_blank"
                  rel="noopener nofollow"
                  className="link-underline inline-flex items-center gap-1.5"
                >
                  <MapPin aria-hidden="true" className="h-4 w-4" />
                  Map
                  <span className="sr-only"> for {branch[0]}</span>
                </a>
              </p>
            </li>
          ))}
        </ul>
        <Link to="/guides/post-a-phone-safely" className="link-underline mt-6 inline-block text-sm">
          How to pack a phone for the post
        </Link>
      </section>

      <section className="mt-16 bg-ink-100 py-16 sm:mt-24 sm:py-20" aria-labelledby="local-recycling">
        <div className="site-container grid gap-8 lg:grid-cols-2 lg:gap-16">
          <div>
            <h2 id="local-recycling" className="section-title">
              If nobody will buy it
            </h2>
            <p className="mt-3 leading-relaxed text-ink-600 sm:text-lg">{centreSentence(town)}</p>
            <Link to="/guides/sell-or-recycle-old-phone" className="link-underline mt-5 inline-block text-sm">
              Should you sell or recycle it?
            </Link>
          </div>
          {town.centres.length > 0 && (
            <ul className="space-y-3">
              {town.centres.map((centre) => (
                <li key={centre[0]} className="rounded-3xl bg-white p-5 sm:p-6">
                  <h3 className="text-lg font-bold text-ink-1000">{centre[0]}</h3>
                  {spotAddress(centre) && <p className="mt-1 text-ink-600">{spotAddress(centre)}</p>}
                  <p className="mt-3 flex items-center justify-between gap-3 text-sm">
                    <span className="text-ink-500">{milesText(centre[3])}</span>
                    <a
                      href={mapLink(centre, '')}
                      target="_blank"
                      rel="noopener nofollow"
                      className="link-underline inline-flex items-center gap-1.5"
                    >
                      <MapPin aria-hidden="true" className="h-4 w-4" />
                      Map
                      <span className="sr-only"> for {centre[0]}</span>
                    </a>
                  </p>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>

      <section className="site-container pt-16 sm:pt-24" aria-labelledby="local-faqs">
        <h2 id="local-faqs" className="section-title mb-8">
          Selling from {town.name}
        </h2>
        <FaqList faqs={townFaqs(town, devices, prices)} />
      </section>

      <section className="site-container pt-16 sm:pt-24" aria-labelledby="near-here">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <h2 id="near-here" className="section-title">
            Near {town.name}
          </h2>
          <Link to={placePath(area.slug)} className="link-underline text-sm">
            All places in {inArea(area.name)}
          </Link>
        </div>
        <LinkList links={town.near.map((near) => ({ ...near, note: near.miles <= 1 ? '1 mile' : `${near.miles} miles` }))} />
      </section>
      <Sources updated={updated} />
    </>
  );
}

function Area({ area, devices, prices }: { area: AreaPage; devices: CatalogueDevice[]; prices: AllPrices }) {
  const place = inArea(area.name);
  const busiest = [...area.towns].sort((a, b) => b.branches - a.branches).slice(0, 3);
  return (
    <>
      <Intro
        place={area}
        title={`Sell your phone in ${place}`}
        text={`Compare what UK recyclers will pay, then post your phone for free. We’ve listed the nearest Post Office branches and recycling centres for ${area.towns.length} places in ${place}. ${listOf(busiest.map((town) => town.name))} have the most branches close by.`}
      />

      {area.counties.length > 0 && (
        <section className="site-container pt-16 sm:pt-24" aria-labelledby="area-counties">
          <h2 id="area-counties" className="section-title mb-8">
            Choose your {area.slug === 'scotland' ? 'area' : 'county'}
          </h2>
          <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
            {area.counties.map((county) => (
              <Link
                key={county.slug}
                to={placePath(county.slug)}
                className="group flex min-h-32 flex-col justify-between rounded-3xl border border-transparent bg-ink-100 p-5 transition-colors hover:border-brand"
              >
                <span className="text-lg font-bold leading-snug text-ink-1000">{county.name}</span>
                <span className="mt-4 flex items-center justify-between text-sm text-ink-600">
                  {county.towns} places
                  <ArrowRight aria-hidden="true" className="h-5 w-5 text-brand-700 transition-transform group-hover:translate-x-1" />
                </span>
              </Link>
            ))}
          </div>
        </section>
      )}

      <section className="site-container pt-16 sm:pt-24" aria-labelledby="area-towns">
        <h2 id="area-towns" className="section-title mb-3">
          {area.kind === 'region' ? `Every place we cover in ${place}` : `Towns and cities in ${place}`}
        </h2>
        <p className="mb-6 text-ink-600">The number shows how many Post Office branches are within three miles.</p>
        <LinkList links={area.towns.map((town) => ({ ...town, note: String(town.branches) }))} />
      </section>

      <Phones devices={devices} prices={prices} title="What your phone could be worth" />

      {area.siblings.length > 0 && (
        <section className="site-container pt-16 sm:pt-24" aria-labelledby="area-siblings">
          <h2 id="area-siblings" className="section-title mb-6">
            {area.kind === 'region' ? 'Other parts of the UK' : `Elsewhere in ${inArea(area.region.name)}`}
          </h2>
          <div className="flex flex-wrap gap-2 sm:gap-3">
            {area.siblings.map((sibling) => (
              <Link key={sibling.slug} to={placePath(sibling.slug)} className="pill pill-off min-h-11">
                {sibling.name}
              </Link>
            ))}
          </div>
        </section>
      )}
      <Sources />
    </>
  );
}

/** Type a town name to jump to its page. */
function TownSearch({ all }: { all: HubPage['all'] }) {
  const [query, setQuery] = useState('');
  const term = query.trim().toLowerCase();
  const matches =
    term.length < 2
      ? []
      : all
          .filter(([, name]) => name.toLowerCase().includes(term))
          .sort((a, b) => Number(b[1].toLowerCase().startsWith(term)) - Number(a[1].toLowerCase().startsWith(term)))
          .slice(0, 8);

  return (
    <section className="site-container pt-16 sm:pt-24" aria-labelledby="town-search">
      <h2 id="town-search" className="section-title mb-6">
        Find your town
      </h2>
      <label className="flex h-14 max-w-xl items-center gap-3 rounded-full border-2 border-brand bg-white px-5 focus-within:border-brand-600">
        <Search aria-hidden="true" className="h-5 w-5 flex-shrink-0 text-ink-400" />
        <input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Town or city, e.g. Preston"
          aria-label="Town or city"
          className="w-full bg-transparent text-ink-1000 placeholder:text-ink-400 focus:outline-none"
        />
      </label>
      <div aria-live="polite" className="mt-4">
        {term.length >= 2 && matches.length === 0 && (
          <p className="text-ink-600">We haven’t written that one up yet, but you can sell from any UK address.</p>
        )}
        {matches.length > 0 && <LinkList links={matches.map(([slug, name, note]) => ({ slug, name, note }))} />}
      </div>
    </section>
  );
}

function Hub({ hub }: { hub: HubPage }) {
  return (
    <>
      <Intro
        place={hub}
        title="Sell your phone from anywhere in the UK"
        text={`Everything is done by free post, so it doesn’t matter where you live. Pick your town to see the closest Post Office branches and recycling centres. We’ve covered ${hub.towns} places so far.`}
      />
      <TownSearch all={hub.all} />
      <section className="site-container pt-16 sm:pt-24" aria-labelledby="hub-regions">
        <h2 id="hub-regions" className="section-title mb-8">
          Browse by region
        </h2>
        <div className="grid gap-3 sm:gap-4 md:grid-cols-2">
          {hub.regions.map((region) => (
            <div key={region.slug} className="rounded-3xl bg-ink-100 p-6 sm:p-8">
              <h3 className="flex items-baseline justify-between gap-4 text-xl font-bold text-ink-1000 sm:text-2xl">
                <Link to={placePath(region.slug)} className="transition-colors hover:text-brand-700">
                  {region.name}
                </Link>
                <span className="whitespace-nowrap text-sm font-normal text-ink-600">{region.towns} places</span>
              </h3>
              <p className="mt-4 text-sm font-semibold text-ink-1000">Biggest places</p>
              <ul className="mt-1 flex flex-wrap gap-x-4">
                {region.biggest.map((town) => (
                  <li key={town.slug}>
                    <Link to={placePath(town.slug)} className="inline-flex min-h-10 items-center text-ink-600 hover:text-brand-700">
                      {town.name}
                    </Link>
                  </li>
                ))}
              </ul>
              {region.counties.length > 0 && (
                <>
                  <p className="mt-3 text-sm font-semibold text-ink-1000">
                    {region.slug === 'scotland' ? 'Areas' : 'Counties'}
                  </p>
                  <ul className="mt-1 flex flex-wrap gap-x-4">
                    {region.counties.map((county) => (
                      <li key={county.slug}>
                        <Link
                          to={placePath(county.slug)}
                          className="inline-flex min-h-10 items-center text-ink-600 hover:text-brand-700"
                        >
                          {county.name}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </>
              )}
            </div>
          ))}
        </div>
      </section>
      <Sources />
    </>
  );
}

/** /sell-my-phone and everything under it: the UK, its regions, counties and towns. */
export default function PlacePage() {
  const { slug } = useParams<{ slug: string }>();
  const path = slug ? placePath(slug) : PLACES_PATH;
  const { data, missing } = useCurrentPage();
  const prices = useLivePrices(data?.prices);

  if (missing) return <NotFound />;
  if (!data?.place) {
    return (
      <div className="min-h-screen bg-white">
        <Header />
        <div className="flex items-center justify-center py-32">
          <Loader2 className="h-10 w-10 animate-spin text-ink-400" aria-label="Loading" />
        </div>
      </div>
    );
  }

  const { place, devices = [], updated } = data;
  const crumbs = placeCrumbs(place);
  return (
    <div className="min-h-screen bg-white">
      <Seo
        {...placeSeo(place)}
        path={path}
        crumbs={crumbs}
        schema={[
          {
            '@type': 'Service',
            name: place.kind === 'hub' ? 'Phone recycling price comparison' : `Sell your phone in ${place.name}`,
            serviceType: 'Phone recycling price comparison',
            url: absoluteUrl(path),
            provider: { '@id': `${SITE_URL}/#organization` },
            areaServed:
              place.kind === 'hub'
                ? { '@type': 'Country', name: 'United Kingdom' }
                : {
                    '@type': place.kind === 'town' ? 'City' : 'AdministrativeArea',
                    name: place.name,
                    ...(place.kind === 'town'
                      ? { containedInPlace: { '@type': 'AdministrativeArea', name: (place.county || place.region).name } }
                      : {}),
                  },
          },
        ]}
      />
      <Header />
      <main>
        {place.kind === 'hub' && <Hub hub={place} />}
        {place.kind === 'town' && <Town town={place} devices={devices} prices={prices} updated={updated} />}
        {(place.kind === 'region' || place.kind === 'county') && <Area area={place} devices={devices} prices={prices} />}
        <PageExtras />
      </main>
      <Footer />
    </div>
  );
}
