import { useEffect, useMemo, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import Header from '../components/Header';
import Hero from '../components/Hero';
import HowItWorks from '../components/HowItWorks';
import BrandShowcase from '../components/BrandShowcase';
import PopularDevices from '../components/PopularDevices';
import WhySellWithUs from '../components/WhySellWithUs';
import WhatSetsUsApart from '../components/WhatSetsUsApart';
import LatestArticles from '../components/LatestArticles';
import Footer from '../components/Footer';
import { brandAPI, deviceAPI } from '../services/api';
import { ApiResult } from '../services/apiTypes';

interface Brand {
  _id: string;
  name: string;
}

const FALLBACK_BRANDS = ['Apple', 'Samsung', 'Google', 'OnePlus'];

/** Endless strip of real model names from the catalogue. */
function DeviceMarquee() {
  const [names, setNames] = useState<string[]>([]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const response = (await deviceAPI.getAllDevices({ limit: 24 })) as unknown as ApiResult<{ name: string }[]>;
        if (!cancelled && response.success && Array.isArray(response.data)) {
          setNames(response.data.map((d) => d.name));
        }
      } catch (error) {
        console.error('Error fetching marquee devices:', error);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  if (names.length === 0) return null;

  return (
    <section aria-label="Phones we compare" className="border-y border-white/[0.06] bg-white/[0.015] py-5">
      <div className="mask-fade-x flex overflow-hidden">
        <div className="flex min-w-max animate-marquee items-center gap-10 pr-10 hover:[animation-play-state:paused]">
          {[...names, ...names].map((name, i) => (
            <span key={`${name}-${i}`} className="flex items-center gap-10 whitespace-nowrap font-display text-lg font-semibold text-night-400 sm:text-xl">
              {name}
              <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-brand" />
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}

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
    <div className="min-h-screen overflow-x-hidden bg-night-950">
      <Header />
      <Hero />
      <DeviceMarquee />
      <HowItWorks />
      <BrandShowcase brands={showcaseBrands} />
      <PopularDevices brands={brands} />
      <WhySellWithUs />
      <WhatSetsUsApart />
      <LatestArticles />

      {/* Closing call to action */}
      <section className="site-container pt-6">
        <div className="border-gradient relative overflow-hidden rounded-5xl bg-night-900 px-6 py-14 text-center sm:px-12 sm:py-20">
          <div aria-hidden="true" className="bg-grid absolute inset-0 opacity-60" />
          <div aria-hidden="true" className="glow-lime absolute -bottom-48 left-1/2 h-[420px] w-[720px] -translate-x-1/2" />
          <span className="eyebrow relative">Takes about a minute</span>
          <h2 className="relative mx-auto mt-5 max-w-2xl font-display text-4xl font-bold leading-[1.05] tracking-tight text-white sm:text-6xl">
            Ready to turn your old phone into <span className="text-gradient">cash?</span>
          </h2>
          <p className="relative mx-auto mt-4 max-w-xl text-night-300">
            Find your model, compare offers and send it off for free today.
          </p>
          <div className="relative mt-9 flex flex-col justify-center gap-3 sm:flex-row">
            <Link to="/sell-your-phone" className="btn-accent h-12 px-7">
              Get my quote
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link to="/how-it-works" className="btn-outline h-12 px-7">
              How it works
            </Link>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
