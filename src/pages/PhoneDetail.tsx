import { useState, useEffect } from 'react';
import { useNavigate, Link, useParams } from 'react-router-dom';
import { Loader2, Star } from 'lucide-react';
import Header from '../components/Header';
import Footer from '../components/Footer';
import { DeviceImage, FALLBACK_DEVICE_IMAGE } from '../components/DeviceCard';
import { useCart } from '../contexts/CartContext';
import { deviceAPI, pricingAPI, customerAPI } from '../services/api';

interface Device {
  _id: string;
  name: string;
  brand: {
    name: string;
  };
  image: string;
  category: string;
  storageOptions: string[];
  conditionOptions: string[];
  networkOptions: string[];
}

interface Offer {
  recycler: {
    id: string;
    name: string;
    email: string;
    phone: string;
    logo: string;
    usps: string[];
    rating?: number;
    reviewCount?: number;
  };
  price: number;
  storage: string;
  condition: string;
}

export default function PhoneDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { addToCart } = useCart();
  
  const [device, setDevice] = useState<Device | null>(null);
  const [offers, setOffers] = useState<Offer[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  const [selectedStorage, setSelectedStorage] = useState('');
  const [selectedCondition, setSelectedCondition] = useState('Good');
  const [selectedNetwork, setSelectedNetwork] = useState('Unlocked');

  // Fetch device and pricing data
  useEffect(() => {
    const fetchData = async () => {
      if (!id) return;
      
      try {
        setLoading(true);
        setError(null);

        // Fetch device details
        const deviceResponse: any = await deviceAPI.getDeviceById(id);
        if (deviceResponse?.success) {
          setDevice(deviceResponse.data);
          // Set default storage to first option
          if (deviceResponse.data.storageOptions.length > 0) {
            setSelectedStorage(deviceResponse.data.storageOptions[0]);
          }
          // Set default network to first option or Unlocked
          if (deviceResponse.data.networkOptions && deviceResponse.data.networkOptions.length > 0) {
            setSelectedNetwork(deviceResponse.data.networkOptions[0]);
          }
        }
      } catch (err: any) {
        console.error('Error fetching device:', err);
        setError(err.response?.data?.message || 'Failed to load device');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [id]);

  // Fetch pricing when storage, condition, or network changes
  useEffect(() => {
    const fetchPricing = async () => {
      if (!id || !selectedStorage || !selectedCondition || !selectedNetwork) return;

      try {
        
        const pricingResponse: any = await pricingAPI.getDevicePrices(
          id,
          selectedStorage,
          selectedCondition,
          selectedNetwork
        );
        
        if (pricingResponse?.success) {
          const fetchedOffers = pricingResponse.data.offers || [];
          
          // Filter out partners with no valid price set (0, null, undefined)
          const validOffers = fetchedOffers.filter((offer: Offer) => 
            offer.price && offer.price > 0
          );
          
          // Fetch reviews for each recycler
          const ratingsPromises = validOffers.map(async (offer: Offer) => {
            try {
              const reviewResponse: any = await customerAPI.reviews.getByRecycler(offer.recycler.id);
              
              if (reviewResponse?.success && reviewResponse.data) {
                const reviews = reviewResponse.data.reviews || [];
                const approvedReviews = reviews.filter((r: any) => r.status === 'approved');
                
                if (approvedReviews.length > 0) {
                  const totalRating = approvedReviews.reduce((sum: number, r: any) => sum + r.rating, 0);
                  const avgRating = totalRating / approvedReviews.length;
                  return {
                    recyclerId: offer.recycler.id,
                    rating: Math.round(avgRating * 10) / 10,
                    count: approvedReviews.length
                  };
                }
              }
              return null;
            } catch (err) {
              console.error(`Error fetching reviews for ${offer.recycler.name}:`, err);
              return null;
            }
          });

          const ratingsResults = await Promise.all(ratingsPromises);
          const ratingsMap: Record<string, { rating: number; count: number }> = {};
          
          ratingsResults.forEach((result) => {
            if (result) {
              ratingsMap[result.recyclerId] = { rating: result.rating, count: result.count };
            }
          });
          
          // Add rating data to offers
          const offersWithRatings = validOffers.map((offer: Offer) => ({
            ...offer,
            recycler: {
              ...offer.recycler,
              rating: ratingsMap[offer.recycler.id]?.rating,
              reviewCount: ratingsMap[offer.recycler.id]?.count
            }
          }));
          
          setOffers(offersWithRatings);
        }
      } catch (err: any) {
        console.error('Error fetching pricing:', err);
        setOffers([]);
      }
    };

    fetchPricing();
  }, [id, selectedStorage, selectedCondition, selectedNetwork]);

  const conditionDescriptions: Record<string, string> = {
    Excellent: 'Perfect, no signs of use',
    Good: 'Minor scratches, fully working',
    Fair: 'Visible wear but functional',
    Poor: 'Heavy wear or minor damage',
  };

  const handleSellNow = (offer: Offer) => {
    if (!device) return;

    addToCart({
      deviceId: device._id,
      deviceName: device.name,
      deviceImage: device.image,
      recyclerId: offer.recycler.id,
      recyclerName: offer.recycler.name,
      recyclerLogo: offer.recycler.logo || '',
      recyclerCity: '',
      price: offer.price,
      storage: selectedStorage,
      condition: selectedCondition,
      network: selectedNetwork,
    });

    navigate('/checkout');
  };

  const bestOffer = offers[0];
  const otherOffers = offers.slice(1);
  const deviceImage = device?.image || FALLBACK_DEVICE_IMAGE;

  const renderLogo = (offer: Offer, sizeClass: string) => (
    <span
      className={`flex flex-shrink-0 items-center justify-center overflow-hidden rounded-full border border-white/10 bg-white ${sizeClass}`}
    >
      {offer.recycler.logo ? (
        <img src={offer.recycler.logo} alt="" className="h-full w-full object-contain" />
      ) : (
        <span className="text-sm font-bold text-night-950">
          {offer.recycler.name
            .split(' ')
            .map((w: string) => w[0])
            .join('')
            .substring(0, 2)
            .toUpperCase()}
        </span>
      )}
    </span>
  );

  /** One quiet line under the recycler's name: rating first, then what they offer. */
  const renderNote = (offer: Offer) => {
    const usps = (offer.recycler.usps || []).slice(0, 2).join(' · ');
    const rated = !!offer.recycler.rating && !!offer.recycler.reviewCount;
    if (!rated && !usps) return null;
    return (
      <span className="flex items-center gap-1.5 text-sm text-night-400">
        {rated && (
          <span className="flex items-center gap-1 text-white">
            <Star className="h-3.5 w-3.5 fill-brand text-brand" aria-hidden="true" />
            {offer.recycler.rating} ({offer.recycler.reviewCount})
          </span>
        )}
        <span className="truncate">{usps}</span>
      </span>
    );
  };

  const optionGroup = (
    label: string,
    options: string[],
    selected: string,
    onSelect: (value: string) => void,
  ) => (
    <div>
      <p className="mb-3 text-sm text-night-400">{label}</p>
      <div className="flex flex-wrap gap-2">
        {options.map((option) => (
          <button
            key={option}
            type="button"
            onClick={() => onSelect(option)}
            className={`pill min-w-[4.5rem] ${selected === option ? 'pill-on' : 'pill-off'}`}
            aria-pressed={selected === option}
          >
            {option}
          </button>
        ))}
      </div>
    </div>
  );

  if (loading) {
    return (
      <div className="min-h-screen bg-night-950">
        <Header />
        <div className="flex items-center justify-center py-32">
          <Loader2 className="h-10 w-10 animate-spin text-night-500" />
        </div>
      </div>
    );
  }

  if (error || !device) {
    return (
      <div className="min-h-screen bg-night-950">
        <Header />
        <div className="site-container py-24 text-center">
          <h2 className="mb-3 text-2xl font-bold text-white">Device Not Found</h2>
          <p className="mb-6 text-night-300">We couldn&apos;t find that device. It may have been removed.</p>
          <Link to="/sell-your-phone" className="btn-dark">
            ← Back to all devices
          </Link>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-night-950">
      <Header />

      <main className="site-container pt-8 sm:pt-14">
        <div className="grid gap-10 lg:grid-cols-2 lg:gap-20">
          <div className="relative flex h-72 items-center justify-center sm:h-[420px] lg:sticky lg:top-28 lg:h-[540px] lg:self-start">
            <div
              aria-hidden="true"
              className="glow-lime pointer-events-none absolute left-1/2 top-1/2 h-full w-full -translate-x-1/2 -translate-y-1/2 opacity-70"
            />
            <DeviceImage src={deviceImage} alt={device.name} className="relative h-full max-h-[440px] w-full object-contain" />
          </div>

          <div>
            <h1 className="font-display text-4xl font-bold tracking-tight text-white sm:text-5xl">{device.name}</h1>

            <div className="mt-8 space-y-7">
              {device.storageOptions?.length > 0 &&
                optionGroup('Storage', device.storageOptions, selectedStorage, setSelectedStorage)}
              {/* A single network is not a choice, so there is nothing to show */}
              {device.networkOptions?.length > 1 &&
                optionGroup('Network', device.networkOptions, selectedNetwork, setSelectedNetwork)}
              {device.conditionOptions?.length > 0 && (
                <div>
                  {optionGroup('Condition', device.conditionOptions, selectedCondition, setSelectedCondition)}
                  {conditionDescriptions[selectedCondition] && (
                    <p className="mt-3 text-sm text-night-300">{conditionDescriptions[selectedCondition]}</p>
                  )}
                </div>
              )}
            </div>

            <div className="mt-10 border-t border-white/[0.08] pt-8">
              {bestOffer ? (
                <>
                  <p className="font-display text-6xl font-bold tracking-tight text-brand sm:text-7xl">
                    £{Math.round(bestOffer.price)}
                  </p>
                  <div className="mt-4 flex items-center gap-3">
                    {renderLogo(bestOffer, 'h-10 w-10')}
                    <div className="min-w-0">
                      <p className="truncate font-medium text-white">{bestOffer.recycler.name}</p>
                      {renderNote(bestOffer)}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleSellNow(bestOffer)}
                    className="btn-accent mt-7 h-14 w-full text-base"
                  >
                    Sell now
                  </button>
                </>
              ) : (
                <p className="text-lg text-night-300">No offers for this choice. Try another storage or condition.</p>
              )}
            </div>
          </div>
        </div>

        {otherOffers.length > 0 && (
          <section className="mt-16 sm:mt-24" aria-labelledby="offers-heading">
            <h2 id="offers-heading" className="text-2xl font-bold text-white sm:text-3xl">
              Other offers
            </h2>
            <ul className="mt-6 divide-y divide-white/[0.08] border-y border-white/[0.08]">
              {otherOffers.map((offer: Offer) => (
                <li key={offer.recycler.id} className="flex items-center gap-4 py-5 sm:gap-6">
                  {renderLogo(offer, 'h-11 w-11')}
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium text-white">{offer.recycler.name}</p>
                    {renderNote(offer)}
                  </div>
                  <p className="font-display text-2xl font-bold text-white sm:text-3xl">£{Math.round(offer.price)}</p>
                  <button type="button" onClick={() => handleSellNow(offer)} className="btn-outline px-5 py-2.5">
                    Sell
                  </button>
                </li>
              ))}
            </ul>
          </section>
        )}
      </main>

      <Footer />
    </div>
  );
}
