import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Header from '../components/Header';
import Hero from '../components/Hero';
import HowItWorks from '../components/HowItWorks';
import PopularDevices from '../components/PopularDevices';
import WhySellWithUs from '../components/WhySellWithUs';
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
    <div className="min-h-screen bg-night-950">
      <Header />
      <Hero />
      <PopularDevices brands={brands} />
      <HowItWorks />
      <WhySellWithUs />
      <LatestArticles />

      {/* Closing call to action */}
      <section className="site-container pb-4 pt-6">
        <div className="flex flex-col items-start justify-between gap-6 rounded-xl border border-night-800 bg-night-900 p-6 sm:flex-row sm:items-center sm:p-10">
          <div>
            <h2 className="text-2xl font-semibold text-white">Ready to sell your phone?</h2>
            <p className="mt-2 text-night-300">Find your model and compare offers in about a minute.</p>
          </div>
          <Link to="/sell-your-phone" className="btn-accent flex-shrink-0">
            Get my price
          </Link>
        </div>
      </section>

      <Footer />
    </div>
  );
}
