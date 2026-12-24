import { Link } from 'react-router-dom';
import { deviceImage, onDeviceImageError } from '../../data/deviceImages';
import { picture } from '../../data/pictures';
import { BlogPost } from '../../data/blog';
import { SitePage } from '../../seo/managed';
import { brandPath } from '../../seo/phones';
import { topPrice } from '../../seo/prices';
import { RecyclerSummary } from '../../seo/recyclers';
import { CatalogueDevice } from '../../services/catalogue';
import { AllPrices } from '../../services/livePrices';
import Breadcrumbs from '../Breadcrumbs';
import HowItWorks from '../HowItWorks';
import PhoneTile from '../PhoneTile';
import { Articles, LinkPills, Questions, WrittenText } from './Parts';
import { RecyclerComparison, RecyclerPrices } from './PriceTables';

const TILES = 12;
const ROWS = 15;

interface LandingViewProps {
  page: SitePage;
  phones: CatalogueDevice[];
  prices: AllPrices;
  recyclers?: RecyclerSummary[];
  posts?: BlogPost[];
}

export const landingCrumbs = (page: SitePage) => [
  { name: 'Home', path: '/' },
  { name: page.name, path: page.path },
];

/** The body of a landing page: what was written in the panel, around sections filled with live phones and prices. */
export default function LandingView({ page, phones, prices, recyclers = [], posts }: LandingViewProps) {
  const { blocks = [], brand } = page;
  const has = (block: string) => blocks.includes(block as never);
  const lead = page.image || (brand && phones[0] ? deviceImage(phones[0].image) : '');
  const all = brand ? brandPath(brand) : '/sell-your-phone';
  const priced = phones.filter((phone) => topPrice(prices[phone._id]) > 0);

  return (
    <>
      <section className="site-container pt-6">
        <div className={`grid grid-cols-1 overflow-hidden rounded-4xl bg-ink-100 ${lead ? 'lg:grid-cols-[1.2fr,1fr]' : ''}`}>
          <div className="px-6 py-10 sm:px-12 sm:py-14">
            <Breadcrumbs crumbs={landingCrumbs(page)} />
            <h1 className="mt-4 max-w-3xl break-words text-3xl font-bold tracking-tight text-ink-1000 sm:text-4xl lg:text-5xl">{page.heading || page.name}</h1>
            {page.intro && <p className="mt-4 max-w-2xl whitespace-pre-line leading-relaxed text-ink-600 sm:text-lg">{page.intro}</p>}
            <div className="mt-7 flex flex-col gap-3 sm:flex-row">
              {has('phones') && phones.length > 0 ? (
                <a href="#phones" className="btn-accent">
                  Find my phone
                </a>
              ) : (
                <Link to="/sell-your-phone" className="btn-accent">
                  Find my phone
                </Link>
              )}
              <Link to="/how-it-works" className="btn-outline">
                How it works
              </Link>
            </div>
          </div>
          {lead && (
            <div className={page.image ? 'min-h-56' : 'hidden items-center justify-center p-6 lg:flex'}>
              <img
                alt={page.image ? page.imageAlt || '' : phones[0].imageAlt || phones[0].name}
                width={800}
                height={800}
                {...picture(lead, page.image ? '(min-width: 1024px) 540px, 100vw' : '(min-width: 1024px) 320px, 1px')}
                fetchPriority="high"
                className={page.image ? 'h-full max-h-80 w-full object-cover lg:max-h-none' : 'h-80 w-80 object-contain'}
                onError={page.image ? undefined : onDeviceImageError}
              />
            </div>
          )}
        </div>
      </section>

      {has('phones') && phones.length > 0 && (
        <section id="phones" className="site-container scroll-mt-24 pt-12 sm:pt-16" aria-labelledby="landing-phones">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <h2 id="landing-phones" className="section-title">
              Choose your phone
            </h2>
            <Link to={all} className="link-underline inline-flex min-h-10 items-center text-sm">
              See every {brand ? `${brand} phone` : 'phone'}
            </Link>
          </div>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
            {phones.slice(0, TILES).map((phone) => (
              <PhoneTile key={phone._id} device={phone} price={topPrice(prices[phone._id])} />
            ))}
          </div>
        </section>
      )}

      {has('prices') && priced.length > 0 && (
        <section className="site-container pt-16 sm:pt-24" aria-labelledby="landing-prices">
          <div className="mb-8 max-w-2xl">
            <h2 id="landing-prices" className="section-title">
              Today’s prices, side by side
            </h2>
            <p className="mt-3 text-ink-600 sm:text-lg">
              What each recycler pays for the smallest storage size in working condition. The highest is in green.
            </p>
          </div>
          <RecyclerPrices phones={priced.slice(0, ROWS)} prices={prices} />
        </section>
      )}

      {has('recyclers') && recyclers.length > 0 && (
        <section className="site-container pt-16 sm:pt-24" aria-labelledby="landing-recyclers">
          <div className="mb-8 max-w-2xl">
            <h2 id="landing-recyclers" className="section-title">
              The recyclers compared
            </h2>
            <p className="mt-3 text-ink-600 sm:text-lg">
              Worked out from today’s prices for the smallest storage size in working condition, and from reviews by people who sold a phone here.
            </p>
          </div>
          <RecyclerComparison recyclers={recyclers} />
        </section>
      )}

      <div className="site-container">
        <WrittenText html={page.content} />
      </div>

      {has('steps') && (
        <div className="mt-16 sm:mt-24">
          <HowItWorks />
        </div>
      )}

      <div className="site-container">
        <Questions id="landing-questions" title="Questions people ask" faqs={page.faqs} />
        {has('articles') && <Articles id="landing-articles" title="Guides and articles" posts={posts} />}
        <LinkPills id="landing-links" title="Useful links" links={page.links} />
      </div>
    </>
  );
}
