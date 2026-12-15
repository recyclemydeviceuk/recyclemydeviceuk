import { useEffect, useState } from 'react';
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
    <div className="min-h-screen overflow-x-hidden bg-night-950">
      <Header />
      <Hero />
      <PopularDevices brands={brands} />
      <HowItWorks />
      <WhySellWithUs />
      <LatestArticles />
      <Footer />
    </div>
  );
}
