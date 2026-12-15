import { useState, useEffect } from 'react';
import { useNavigate, Link, useParams } from 'react-router-dom';
import { ArrowRight, Check, Landmark, Loader2, ShieldCheck, Star, Trophy, Truck } from 'lucide-react';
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
              console.log(`Fetching reviews for recycler: ${offer.recycler.name} (ID: ${offer.recycler.id})`);
              const reviewResponse: any = await customerAPI.reviews.getByRecycler(offer.recycler.id);
              console.log(`Review response for ${offer.recycler.name}:`, reviewResponse);
              
              if (reviewResponse?.success && reviewResponse.data) {
                const reviews = reviewResponse.data.reviews || [];
                console.log(`Found ${reviews.length} total reviews, checking for approved...`);
                const approvedReviews = reviews.filter((r: any) => r.status === 'approved');
                console.log(`Found ${approvedReviews.length} approved reviews`);
                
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

          console.log('Ratings Map:', ratingsMap);
          
          // Add rating data to offers
          const offersWithRatings = validOffers.map((offer: Offer) => ({
            ...offer,
            recycler: {
              ...offer.recycler,
              rating: ratingsMap[offer.recycler.id]?.rating,
              reviewCount: ratingsMap[offer.recycler.id]?.count
            }
          }));
          
          console.log('Offers with ratings:', offersWithRatings);
          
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
  const deviceImage = device?.image || FALLBACK_DEVICE_IMAGE;

  const renderStars = (rating: number, size = 'h-3.5 w-3.5') => (
    <span className="flex items-center gap-0.5" aria-label={`${rating} out of 5`}>
      {[1, 2, 3, 4, 5].map((star) => (
        <Star
          key={star}
          className={`${size} ${
            star <= Math.round(rating) ? 'fill-brand text-brand' : 'fill-night-700 text-night-700'
          }`}
        />
      ))}
    </span>
  );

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

  const renderRating = (offer: Offer) =>
    offer.recycler.rating && offer.recycler.reviewCount && offer.recycler.reviewCount > 0 ? (
      <span className="flex items-center gap-1.5 text-xs text-night-300">
        {renderStars(offer.recycler.rating)}
        <span className="font-semibold text-white">{offer.recycler.rating}</span>
        <span>({offer.recycler.reviewCount})</span>
      </span>
    ) : (
      <span className="text-xs text-night-400">Verified recycler</span>
    );

  const optionGroup = (
    label: string,
    options: string[],
    selected: string,
    onSelect: (value: string) => void,
  ) => (
    <div>
      <p className="mb-2.5 text-sm font-semibold text-white">{label}</p>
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

      <div className="site-container pt-6 sm:pt-10">
        {/* Breadcrumb */}
        <nav className="mb-6 flex flex-wrap items-center gap-2 text-sm text-night-400" aria-label="Breadcrumb">
          <Link to="/" className="transition-colors hover:text-white">Home</Link>
          <span>/</span>
          <Link to="/sell-your-phone" className="transition-colors hover:text-white">Sell Your Phone</Link>
          <span>/</span>
          <span className="font-medium text-white">{device.name}</span>
        </nav>

        <div className="grid gap-6 lg:grid-cols-[minmax(0,0.9fr),minmax(0,1.1fr)] xl:grid-cols-[minmax(0,0.85fr),minmax(0,1fr),380px] xl:gap-8">
          {/* Product image */}
          <div className="relative flex aspect-[4/3] items-center justify-center overflow-hidden rounded-4xl border border-white/[0.07] bg-gradient-to-b from-white/[0.06] to-white/[0.01] p-8 sm:aspect-square lg:sticky lg:top-28 lg:self-start">
            <div aria-hidden="true" className="bg-grid absolute inset-0 opacity-50" />
            <div aria-hidden="true" className="glow-lime absolute left-1/2 top-1/2 h-[80%] w-[80%] -translate-x-1/2 -translate-y-1/2" />
            <DeviceImage src={deviceImage} alt={device.name} className="relative h-full max-h-[420px] w-full object-contain" />
          </div>

          {/* Title + options */}
          <div>
            {device.brand?.name && <span className="eyebrow">{device.brand.name}</span>}
            <h1 className="mt-4 font-display text-4xl font-bold tracking-tight text-white sm:text-5xl">{device.name}</h1>
            <p className="mt-3 text-night-400">Pick your options to see what recyclers will pay today.</p>

            <div className="mt-8 space-y-6">
              {device.storageOptions?.length > 0 &&
                optionGroup('Storage', device.storageOptions, selectedStorage, setSelectedStorage)}
              {device.networkOptions?.length > 0 &&
                optionGroup('Network', device.networkOptions, selectedNetwork, setSelectedNetwork)}
              {device.conditionOptions?.length > 0 && (
                <div>
                  {optionGroup('Condition', device.conditionOptions, selectedCondition, setSelectedCondition)}
                  {conditionDescriptions[selectedCondition] && (
                    <p className="mt-3 rounded-2xl border border-white/[0.07] bg-white/[0.03] px-4 py-3 text-sm text-night-300">
                      <span className="font-semibold text-white">{selectedCondition}:</span>{' '}
                      {conditionDescriptions[selectedCondition]}
                    </p>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Highest price offer */}
          <aside className="lg:col-span-2 xl:col-span-1">
            <div className="border-gradient relative overflow-hidden rounded-4xl bg-night-900 p-5 shadow-lift sm:p-6 xl:sticky xl:top-28">
              <div aria-hidden="true" className="glow-lime pointer-events-none absolute -right-24 -top-24 h-64 w-64 opacity-50" />
              {bestOffer ? (
                <>
                  <span className="relative inline-flex items-center gap-1.5 rounded-full bg-brand/15 px-3 py-1 text-xs font-semibold text-brand">
                    <Trophy className="h-3.5 w-3.5" />
                    Highest price offer
                  </span>
                  <div className="mt-5 flex items-center gap-3">
                    {renderLogo(bestOffer, 'h-12 w-12')}
                    <div className="min-w-0">
                      <p className="truncate font-bold text-white">{bestOffer.recycler.name}</p>
                      {renderRating(bestOffer)}
                    </div>
                  </div>
                  <div className="mt-5 flex items-end justify-between gap-3 border-t border-white/[0.08] pt-5">
                    <div>
                      <p className="text-sm text-night-400">You&apos;ll get</p>
                      <p className="font-display text-5xl font-bold tracking-tight text-brand">£{Math.round(bestOffer.price)}</p>
                    </div>
                    <p className="text-right text-xs text-night-400">
                      {selectedStorage} · {selectedNetwork}
                      <br />
                      {selectedCondition} condition
                    </p>
                  </div>
                  <button type="button" onClick={() => handleSellNow(bestOffer)} className="btn-accent mt-5 w-full py-3.5 text-base">
                    Sell Now
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </>
              ) : (
                <div className="py-6 text-center">
                  <p className="font-semibold text-white">No offers for this combination</p>
                  <p className="mt-1 text-sm text-night-400">Try another storage, network or condition.</p>
                </div>
              )}

              <ul className="mt-5 space-y-3 border-t border-white/[0.08] pt-5">
                {[
                  { icon: Truck, title: 'Free postage', text: 'Prepaid label or postage pack' },
                  { icon: ShieldCheck, title: 'Secure and simple', text: 'Data wiped, payment within 24 hours' },
                ].map(({ icon: Icon, title, text }) => (
                  <li key={title} className="flex items-center gap-3">
                    <span className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full bg-brand/10 text-brand ring-1 ring-brand/20">
                      <Icon className="h-5 w-5" />
                    </span>
                    <span>
                      <span className="block text-sm font-semibold text-white">{title}</span>
                      <span className="block text-xs text-night-400">{text}</span>
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </aside>
        </div>

        {/* All offers */}
        <section className="mt-14 sm:mt-20" aria-labelledby="offers-heading">
          <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 id="offers-heading" className="font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
                All <span className="text-gradient">offers</span>
              </h2>
              <p className="mt-1 text-sm text-night-300">
                <span className="font-semibold text-white">{offers.length}</span>{' '}
                {offers.length === 1 ? 'offer' : 'offers'} for {device.name} {selectedStorage}, {selectedCondition}
              </p>
            </div>
            <span className="inline-flex items-center gap-2 rounded-full border border-white/[0.08] px-3 py-1.5 text-xs font-medium text-night-300">
              <span className="h-2 w-2 animate-pulse rounded-full bg-brand" />
              Prices updated live
            </span>
          </div>

          {offers.length === 0 ? (
            <div className="rounded-4xl border border-white/[0.07] bg-white/[0.03] px-6 py-16 text-center">
              <p className="text-lg font-semibold text-white">No offers available</p>
              <p className="mt-1 text-sm text-night-300">Try adjusting your storage, network or condition.</p>
            </div>
          ) : (
            <>
              {/* Column headings (desktop) */}
              <div className="hidden grid-cols-[1.4fr,1.6fr,0.8fr,0.9fr,auto] gap-6 px-6 pb-3 text-xs font-semibold uppercase tracking-wide text-night-400 lg:grid">
                <span>Recycler</span>
                <span>Services</span>
                <span>Postage</span>
                <span>Payment</span>
                <span className="w-[220px] text-right">Price</span>
              </div>

              <div className="space-y-3">
                {offers.map((offer: Offer, index: number) => {
                  const isBest = index === 0;
                  return (
                    <div
                      key={offer.recycler.id}
                      className={`rounded-3xl border p-4 transition-colors sm:p-5 lg:grid lg:grid-cols-[1.4fr,1.6fr,0.8fr,0.9fr,auto] lg:items-center lg:gap-6 lg:px-6 ${
                        isBest
                          ? 'border-brand/60 bg-gradient-to-r from-brand/[0.14] to-brand/[0.03] shadow-[0_0_40px_-10px_rgba(197,237,136,0.35)]'
                          : 'border-white/[0.06] bg-white/[0.03] hover:border-white/15'
                      }`}
                    >
                      {/* Recycler */}
                      <div className="flex items-center gap-3">
                        {renderLogo(offer, 'h-12 w-12')}
                        <div className="min-w-0">
                          <p className="truncate font-bold text-white">{offer.recycler.name}</p>
                          {renderRating(offer)}
                        </div>
                        {isBest && (
                          <span className="ml-auto rounded-full bg-brand px-2.5 py-1 text-[11px] font-semibold text-night-950 lg:hidden">
                            Best price
                          </span>
                        )}
                      </div>

                      {/* Services */}
                      <div className="mt-3 lg:mt-0">
                        {offer.recycler.usps && offer.recycler.usps.length > 0 ? (
                          <ul className="space-y-1">
                            {offer.recycler.usps.slice(0, 2).map((usp: string, i: number) => (
                              <li key={i} className="flex items-start gap-2 text-sm text-night-200">
                                <Check className="mt-0.5 h-4 w-4 flex-shrink-0 text-brand" />
                                <span className="line-clamp-1">{usp}</span>
                              </li>
                            ))}
                          </ul>
                        ) : (
                          <span className="text-sm text-night-400">Standard service</span>
                        )}
                      </div>

                      {/* Postage + payment (stacked chips on mobile) */}
                      <div className="mt-3 flex flex-wrap gap-2 lg:contents">
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-white/[0.05] px-3 py-1 text-xs font-medium text-night-200 lg:bg-transparent lg:p-0 lg:text-sm">
                          <Truck className="h-3.5 w-3.5 lg:hidden" /> Free
                        </span>
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-white/[0.05] px-3 py-1 text-xs font-medium text-night-200 lg:bg-transparent lg:p-0 lg:text-sm">
                          <Landmark className="h-3.5 w-3.5 lg:hidden" /> Bank transfer
                        </span>
                      </div>

                      {/* Price + CTA */}
                      <div className="mt-4 flex items-center justify-between gap-4 border-t border-white/[0.08] pt-4 lg:mt-0 lg:w-[220px] lg:justify-end lg:border-0 lg:pt-0">
                        <div className="lg:text-right">
                          {isBest && <p className="hidden text-[11px] font-semibold uppercase tracking-wide text-night-300 lg:block">Best price</p>}
                          <p className={`font-display text-3xl font-bold tracking-tight ${isBest ? 'text-brand' : 'text-white'}`}>£{Math.round(offer.price)}</p>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleSellNow(offer)}
                          className={isBest ? 'btn-accent px-5 py-2.5' : 'btn-outline px-5 py-2.5'}
                        >
                          Sell Now
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </>
          )}
        </section>
      </div>

      <Footer />
    </div>
  );
}
