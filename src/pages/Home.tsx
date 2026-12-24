import { Link } from 'react-router-dom';
import Header from '../components/Header';
import Hero from '../components/Hero';
import PageExtras from '../components/page/PageExtras';
import HowItWorks from '../components/HowItWorks';
import BrandShowcase from '../components/BrandShowcase';
import PopularDevices from '../components/PopularDevices';
import WhySellWithUs from '../components/WhySellWithUs';
import WhatSetsUsApart from '../components/WhatSetsUsApart';
import HomeReviews from '../components/HomeReviews';
import PhoneRanges from '../components/PhoneRanges';
import FreePostage from '../components/FreePostage';
import PreparePhone from '../components/PreparePhone';
import SecondLife from '../components/SecondLife';
import LatestArticles from '../components/LatestArticles';
import Footer from '../components/Footer';
import Seo from '../seo/Seo';
import { useBuiltPageData } from '../seo/pageData';
import { SITE_NAME, SITE_URL } from '../seo/site';
import { useCatalogue } from '../services/catalogue';
import { useLivePrices } from '../services/livePrices';

export default function Home() {
  const built = useBuiltPageData('/');
  const { devices: loaded, failed } = useCatalogue(built?.devices);
  const devices = loaded || (failed ? [] : null);
  const phones = devices || [];
  const prices = useLivePrices(built?.prices);
  const brands = [...new Set(phones.map((device) => device.brand?.name).filter(Boolean))].slice(0, 4);

  return (
    <div className="min-h-screen bg-white">
      <Seo
        title="Sell My Phone | Compare UK Phone Recycling Prices"
        description="Sell your old iPhone or Samsung for the best price. Compare offers from verified UK recyclers, post it free and get paid by bank transfer."
        path="/"
        schema={[
          {
            '@type': 'WebSite',
            '@id': `${SITE_URL}/#website`,
            name: SITE_NAME,
            url: `${SITE_URL}/`,
            inLanguage: 'en-GB',
            publisher: { '@id': `${SITE_URL}/#organization` },
          },
        ]}
      />
      <Header />
      <main>
        <Hero devices={devices} prices={prices} />
        <HowItWorks />
        <HomeReviews built={built?.reviews} />
        <BrandShowcase brands={brands} devices={phones} />
        <PopularDevices brands={brands} devices={phones} />
        <WhySellWithUs devices={devices} prices={prices} />
        <PhoneRanges devices={phones} prices={prices} />
        <FreePostage />
        <PreparePhone />
        <WhatSetsUsApart />
        <SecondLife />
        <LatestArticles />

        {/* Closing call to action */}
        <section className="site-container pt-6">
          <div className="relative overflow-hidden rounded-4xl bg-brand px-6 py-12 text-center sm:px-12 sm:py-16">
            <h2 className="relative text-3xl font-bold tracking-tight text-white sm:text-4xl">
              Ready to sell your old phone?
            </h2>
            <p className="relative mx-auto mt-3 max-w-xl font-medium text-white sm:text-lg">
              Find your model, compare offers and send it off for free today.
            </p>
            <div className="relative mt-8 flex flex-col justify-center gap-3 sm:flex-row">
              <Link to="/sell-your-phone" className="btn-white">
                Get my quote
              </Link>
              <Link to="/how-it-works" className="btn-outline border-white bg-transparent text-white hover:border-white hover:bg-white hover:text-brand-700">
                How it works
              </Link>
            </div>
          </div>
        </section>

        <PageExtras />
      </main>
      <Footer />
    </div>
  );
}
