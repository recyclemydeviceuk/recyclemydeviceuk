import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import Header from '../components/Header';
import Hero from '../components/Hero';
import HowItWorks from '../components/HowItWorks';
import BrandShowcase from '../components/BrandShowcase';
import PopularDevices from '../components/PopularDevices';
import WhySellWithUs from '../components/WhySellWithUs';
import WhatSetsUsApart from '../components/WhatSetsUsApart';
import PriceByCondition from '../components/PriceByCondition';
import PhoneRanges from '../components/PhoneRanges';
import FreePostage from '../components/FreePostage';
import PreparePhone from '../components/PreparePhone';
import SecondLife from '../components/SecondLife';
import LatestArticles from '../components/LatestArticles';
import Footer from '../components/Footer';
import { brandAPI } from '../services/api';
import { ApiResult } from '../services/apiTypes';

interface Brand {
  _id: string;
  name: string;
}

const FALLBACK_BRANDS = ['Apple', 'Samsung', 'Google', 'OnePlus'];

export default function Home() {
  const [brands, setBrands] = useState<string[]>([]);
  const showcaseBrands = useMemo(() => brands.slice(0, 4), [brands]);

  useEffect(() => {
    const fetchBrands = async () => {
      try {
        const response = (await brandAPI.getAllBrands()) as unknown as ApiResult<Brand[]>;
        if (response.success && Array.isArray(response.data) && response.data.length > 0) {
          setBrands(response.data.slice(0, 6).map((brand: Brand) => brand.name));
          return;
        }
        setBrands(FALLBACK_BRANDS);
      } catch (error) {
        console.error('Error fetching brands:', error);
        setBrands(FALLBACK_BRANDS);
      }
    };

    fetchBrands();
  }, []);

  return (
    <div className="min-h-screen bg-white">
      <Header />
      <Hero />
      <HowItWorks />
      <BrandShowcase brands={showcaseBrands} />
      <PopularDevices brands={brands} />
      <PriceByCondition />
      <WhySellWithUs />
      <PhoneRanges />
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

      <Footer />
    </div>
  );
}
