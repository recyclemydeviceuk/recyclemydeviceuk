import { Link } from 'react-router-dom';
import Breadcrumbs from '../components/Breadcrumbs';
import Footer from '../components/Footer';
import Header from '../components/Header';
import PhoneTile from '../components/PhoneTile';
import { deviceImage, onDeviceImageError } from '../data/deviceImages';
import Seo, { Crumb } from '../seo/Seo';
import { absoluteUrl } from '../seo/site';
import { brandPath, PhoneGroup, phonePath, shortName } from '../seo/phones';
import { bestPrice, CONDITIONS, pounds, topPrice } from '../seo/prices';
import { CatalogueDevice } from '../services/catalogue';
import { AllPrices } from '../services/livePrices';

interface PhoneGroupPageProps {
  group: PhoneGroup;
  groups: PhoneGroup[];
  devices: CatalogueDevice[];
  prices: AllPrices;
}

/** Highest priced phone in the group and what is left when the condition drops. Built from the real offers. */
function summary(phones: CatalogueDevice[], prices: AllPrices): string {
  const ranked = phones
    .map((phone) => ({ phone, top: topPrice(prices[phone._id]) }))
    .filter(({ top }) => top > 0)
    .sort((a, b) => b.top - a.top);
  if (ranked.length === 0) return '';
  const first = ranked[0];
  if (ranked.length === 1) return `The ${shortName(first.phone.name)} is fetching up to ${pounds(first.top)} today.`;
  const last = ranked[ranked.length - 1];
  return `Top prices today run from ${pounds(last.top)} for the ${shortName(last.phone.name)} to ${pounds(first.top)} for the ${shortName(first.phone.name)}.`;
}

/** Every phone from one maker or one series, with a price table. */
export default function PhoneGroupPage({ group, groups, devices, prices }: PhoneGroupPageProps) {
  const phones = devices.filter(group.matches);
  const isBrand = group.kind === 'brand';
  const brand = groups.find((candidate) => candidate.kind === 'brand' && candidate.brand === group.brand);
  const otherSeries = groups.filter(
    (candidate) => candidate.kind === 'series' && candidate.brand === group.brand && candidate.slug !== group.slug,
  );
  const path = `/sell/${group.slug}`;
  const name = shortName(group.name);
  const names = phones.map((phone) => shortName(phone.name));
  const lead = phones[0];

  const crumbs: Crumb[] = [
    { name: 'Home', path: '/' },
    { name: 'Sell Your Phone', path: '/sell-your-phone' },
    ...(!isBrand && brand ? [{ name: brand.name, path: brandPath(brand.brand) }] : []),
    { name, path },
  ];

  return (
    <div className="min-h-screen bg-white">
      <Seo
        title={isBrand ? `Sell My ${group.name} | Compare All ${phones.length} Models` : `Sell ${name.replace('series', 'Series')} Phones | Compare UK Prices`}
        description={
          isBrand
            ? `Sell your ${group.name} for the best price. Compare offers from UK recyclers on ${phones.length} models, from the ${names[names.length - 1]} to the ${names[0]}, with free postage.`
            : `Compare what UK recyclers pay for the ${names.slice(0, 4).join(', ').replace(/, ([^,]+)$/, ' and $1')}. Every storage size and condition, with free postage.`
        }
        path={path}
        crumbs={crumbs}
        schema={[
          {
            '@type': 'ItemList',
            name: `${group.name} phones you can sell`,
            numberOfItems: phones.length,
            itemListElement: phones.map((phone, index) => ({
              '@type': 'ListItem',
              position: index + 1,
              name: phone.name,
              url: absoluteUrl(phonePath(phone)),
            })),
          },
        ]}
      />
      <Header />

      <main>
        <section className="site-container pt-6">
          <div className="grid overflow-hidden rounded-4xl bg-ink-100 lg:grid-cols-[1.2fr,1fr]">
            <div className="px-6 py-10 sm:px-12 sm:py-14">
              <Breadcrumbs crumbs={crumbs} />
              <h1 className="mt-4 text-3xl font-bold tracking-tight text-ink-1000 sm:text-4xl lg:text-5xl">
                {isBrand ? `Sell your ${group.name}` : `Sell your ${name} phone`}
              </h1>
              <p className="mt-4 max-w-xl leading-relaxed text-ink-600 sm:text-lg">
                {phones.length === 1 ? 'One model' : `${phones.length} models`}, every recycler’s price side by side.{' '}
                {summary(phones, prices)}
              </p>
              <a href="#models" className="btn-accent mt-7">
                Find my model
              </a>
            </div>
            {lead && (
              <div className="hidden items-center justify-center p-6 lg:flex">
                <img
                  src={deviceImage(lead.image)}
                  alt={lead.name}
                  width={800}
                  height={800}
                  fetchPriority="high"
                  className="h-80 w-80 object-contain"
                  onError={onDeviceImageError}
                />
              </div>
            )}
          </div>
        </section>

        <section id="models" className="site-container scroll-mt-24 pt-12 sm:pt-16" aria-labelledby="models-heading">
          <h2 id="models-heading" className="section-title mb-8">
            Choose your model
          </h2>
          <div className={`grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 ${phones.length === 5 ? 'lg:grid-cols-5' : 'lg:grid-cols-4'}`}>
            {phones.map((phone) => (
              <PhoneTile key={phone._id} device={phone} price={topPrice(prices[phone._id])} />
            ))}
          </div>
        </section>

        <section className="site-container pt-16 sm:pt-24" aria-labelledby="group-prices">
          <div className="mb-8 max-w-2xl">
            <h2 id="group-prices" className="section-title">
              {name} prices by condition
            </h2>
            <p className="mt-3 text-ink-600 sm:text-lg">
              The best offer today for the smallest storage size of each model. Bigger sizes pay more.
            </p>
          </div>
          <div className="overflow-x-auto rounded-3xl border border-ink-200">
            <table className="w-full min-w-[640px] text-left">
              <caption className="sr-only">Best {name} prices by model and condition</caption>
              <thead>
                <tr className="border-b border-ink-200 bg-ink-100 text-sm text-ink-1000">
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
                {phones.map((phone) => {
                  const storage = phone.storageOptions?.[0];
                  return (
                    <tr key={phone._id} className="border-b border-ink-200 last:border-0">
                      <th scope="row" className="px-5 py-4 font-normal">
                        <Link to={phonePath(phone)} className="font-bold text-ink-1000 hover:text-brand-700">
                          {shortName(phone.name)}
                        </Link>
                        <span className="ml-2 text-sm text-ink-500">{storage}</span>
                      </th>
                      {CONDITIONS.map((condition) => {
                        const best = bestPrice(prices[phone._id], storage, condition);
                        return (
                          <td key={condition} className="px-3 py-4 text-right font-bold text-ink-1000 last:pr-5">
                            {best ? pounds(best.price) : '–'}
                          </td>
                        );
                      })}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>

        {otherSeries.length > 0 && (
          <section className="site-container pt-16 sm:pt-24" aria-labelledby="other-series">
            <h2 id="other-series" className="section-title mb-6">
              {isBrand ? `Browse ${group.name} by series` : `Other ${brand?.name || group.brand} series`}
            </h2>
            <div className="flex flex-wrap gap-2 sm:gap-3">
              {otherSeries.map((series) => (
                <Link key={series.slug} to={`/sell/${series.slug}`} className="pill pill-off min-h-11">
                  {shortName(series.name)}
                </Link>
              ))}
              {!isBrand && brand && (
                <Link to={brandPath(brand.brand)} className="pill pill-off min-h-11">
                  All {brand.name} models
                </Link>
              )}
            </div>
          </section>
        )}
      </main>

      <Footer />
    </div>
  );
}
