import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import Header from '../components/Header';
import Footer from '../components/Footer';
import { DeviceImage } from '../components/DeviceCard';
import { useCart } from '../contexts/CartContext';
import { orderAPI } from '../services/api';
import { ApiResult } from '../services/apiTypes';

export default function Checkout() {
  const navigate = useNavigate();
  const { cartItem, removeFromCart, clearCart } = useCart();

  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phoneNumber: '',
    streetAddress: '',
    city: '',
    postcode: '',
    orderNotes: '',
    accountHolderName: '',
    sortCode: '',
    accountNumber: '',
  });

  const [postageOption, setPostageOption] = useState<'print_label' | 'send_pack'>('print_label');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [orderCompleted, setOrderCompleted] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!cartItem) return;
    
    setSubmitting(true);
    setError(null);

    try {
      // Prepare order data
      const orderData = {
        deviceId: cartItem.deviceId,
        recyclerId: cartItem.recyclerId,
        deviceCondition: cartItem.condition.toLowerCase(),
        storage: cartItem.storage,
        network: cartItem.network,
        postageOption,
        amount: cartItem.price,
        customerName: `${formData.firstName} ${formData.lastName}`,
        customerEmail: formData.email,
        customerPhone: formData.phoneNumber,
        address: formData.streetAddress,
        city: formData.city,
        postcode: formData.postcode,
        deviceNotes: formData.orderNotes,
      };

      // Submit order to backend
      const response = (await orderAPI.createOrder(orderData)) as unknown as ApiResult<{
        orderNumber: string;
        orderId: string;
      }>;
      
      console.log('Order API Response:', response);

      if (response.success) {
        // Set flag to prevent useEffect from redirecting
        setOrderCompleted(true);
        
        const navigationState = {
          orderNumber: response.data?.orderNumber,
          orderId: response.data?.orderId,
          deviceName: cartItem.deviceName,
          deviceImage: cartItem.deviceImage,
          recyclerName: cartItem.recyclerName,
          price: cartItem.price,
          email: formData.email,
          customerName: `${formData.firstName} ${formData.lastName}`,
          storage: cartItem.storage,
          condition: cartItem.condition,
          postageOption,
          customerPhone: formData.phoneNumber,
          shippingAddress: `${formData.streetAddress}, ${formData.city}, ${formData.postcode}`,
        };
        
        console.log('Navigating to order confirmation with state:', navigationState);
        
        // Navigate to order confirmation with backend data
        navigate('/order-confirmation', {
          state: navigationState,
          replace: true, // Replace history entry to prevent back button issues
        });
        
        // Clear cart after navigation
        setTimeout(() => clearCart(), 100);
      } else {
        console.error('Order creation failed:', response);
        setError(response.message || 'Failed to create order');
      }
    } catch (err: any) {
      console.error('Order submission error:', err);
      setError(err.response?.data?.message || 'Failed to submit order. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleRemoveDevice = () => {
    removeFromCart();
    navigate('/sell-your-phone');
  };

  // Redirect if cart is empty (but not if order was just completed)
  useEffect(() => {
    if (!cartItem && !orderCompleted) {
      navigate('/sell-your-phone');
    }
  }, [cartItem, navigate, orderCompleted]);

  if (!cartItem) {
    return null;
  }

  const textField = (
    name: keyof typeof formData,
    label: string,
    options: { type?: string; placeholder?: string; maxLength?: number; autoComplete?: string; inputMode?: 'numeric' } = {},
  ) => (
    <div>
      <label htmlFor={`checkout-${name}`} className="field-label">
        {label}
      </label>
      <input
        id={`checkout-${name}`}
        type={options.type || 'text'}
        name={name}
        value={formData[name]}
        onChange={handleChange}
        placeholder={options.placeholder}
        maxLength={options.maxLength}
        autoComplete={options.autoComplete}
        inputMode={options.inputMode}
        required
        className="field h-12"
      />
    </div>
  );

  const sectionHeading = (title: string) => <h2 className="mb-5 text-xl font-bold text-white">{title}</h2>;

  const postageChoices = [
    {
      value: 'print_label' as const,
      title: 'Email me a label',
      text: 'Print it at home',
    },
    {
      value: 'send_pack' as const,
      title: 'Post me a pack',
      text: 'Arrives in 2 to 3 days',
    },
  ];

  return (
    <div className="min-h-screen bg-night-950">
      <Header variant="minimal" />

      <div className="site-container pt-8 sm:pt-12">
        <h1 className="mb-10 font-display text-4xl font-bold tracking-tight text-white sm:text-5xl">Checkout</h1>

        <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr),380px] lg:gap-20">
          {/* Form */}
          <form onSubmit={handleSubmit} className="order-2 space-y-12 lg:order-1">
            {error && (
              <div className="rounded-2xl border border-red-500/25 bg-red-500/10 p-4">
                <p className="text-sm text-red-400">{error}</p>
              </div>
            )}

            <section>
              {sectionHeading('Your details')}
              <div className="grid gap-4 sm:grid-cols-2">
                {textField('firstName', 'First name', { autoComplete: 'given-name' })}
                {textField('lastName', 'Last name', { autoComplete: 'family-name' })}
                {textField('email', 'Email', { type: 'email', autoComplete: 'email' })}
                {textField('phoneNumber', 'Phone number', { type: 'tel', autoComplete: 'tel' })}
              </div>
            </section>

            <section>
              {sectionHeading('Your address')}
              <div className="grid gap-4">
                {textField('streetAddress', 'Street address', { autoComplete: 'street-address' })}
                <div className="grid gap-4 sm:grid-cols-2">
                  {textField('city', 'City', { autoComplete: 'address-level2' })}
                  {textField('postcode', 'Postcode', { autoComplete: 'postal-code' })}
                </div>
              </div>
            </section>

            <section>
              {sectionHeading('Bank account to pay')}
              <div className="grid gap-4">
                {textField('accountHolderName', 'Account holder name', { autoComplete: 'name' })}
                <div className="grid gap-4 sm:grid-cols-2">
                  {textField('sortCode', 'Sort code', { placeholder: '00-00-00', maxLength: 8, inputMode: 'numeric' })}
                  {textField('accountNumber', 'Account number', {
                    maxLength: 8,
                    inputMode: 'numeric',
                  })}
                </div>
              </div>
            </section>

            <section>
              {sectionHeading('Free postage')}
              <div className="grid gap-3 sm:grid-cols-2">
                {postageChoices.map(({ value, title, text }) => {
                  const selected = postageOption === value;
                  return (
                    <button
                      key={value}
                      type="button"
                      onClick={() => setPostageOption(value)}
                      className={`rounded-2xl border p-5 text-left transition-colors ${
                        selected ? 'border-brand bg-brand/[0.08]' : 'border-white/10 hover:border-white/25'
                      }`}
                      aria-pressed={selected}
                    >
                      <span className="block font-semibold text-white">{title}</span>
                      <span className="mt-1 block text-sm text-night-400">{text}</span>
                    </button>
                  );
                })}
              </div>
            </section>

            <button type="submit" disabled={submitting} className="btn-accent h-14 w-full text-base">
              {submitting ? (
                <>
                  <Loader2 className="h-5 w-5 animate-spin" />
                  Placing order...
                </>
              ) : (
                <>Sell for £{Math.round(cartItem.price)}</>
              )}
            </button>
          </form>

          {/* Summary */}
          <aside className="order-1 lg:order-2">
            <div className="rounded-3xl border border-white/[0.07] bg-night-900 p-6 lg:sticky lg:top-6">
              <div className="flex items-center gap-4">
                <div className="flex h-20 w-20 flex-shrink-0 items-center justify-center">
                  <DeviceImage src={cartItem.deviceImage} alt="" className="h-full w-full object-contain" />
                </div>
                <div className="min-w-0">
                  <p className="font-semibold leading-snug text-white">{cartItem.deviceName}</p>
                  <p className="mt-1 text-sm text-night-400">
                    {[cartItem.storage, cartItem.condition, cartItem.network].filter(Boolean).join(' · ')}
                  </p>
                </div>
              </div>

              <div className="mt-6 border-t border-white/[0.08] pt-5">
                <p className="font-display text-4xl font-bold tracking-tight text-brand">
                  £{Number(cartItem.price).toFixed(2)}
                </p>
                <p className="mt-1 text-sm text-night-300">from {cartItem.recyclerName}</p>
              </div>

              <div className="mt-6 flex gap-6 text-sm">
                <button
                  type="button"
                  onClick={() => navigate(`/phone/${cartItem.deviceId}`)}
                  className="text-night-300 transition-colors hover:text-brand"
                >
                  Change
                </button>
                <button
                  type="button"
                  onClick={handleRemoveDevice}
                  className="text-night-300 transition-colors hover:text-red-300"
                >
                  Remove
                </button>
              </div>
            </div>
          </aside>
        </div>
      </div>

      <Footer />
    </div>
  );
}
