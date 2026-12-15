import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Banknote, Landmark, Loader2, Package, Printer, ShieldCheck, Trash2, Truck } from 'lucide-react';
import Header from '../components/Header';
import Footer from '../components/Footer';
import { FALLBACK_DEVICE_IMAGE } from '../components/DeviceCard';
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

  const sectionHeading = (step: number, title: string, subtitle?: string) => (
    <div className="mb-5">
      <h2 className="flex items-center gap-3 text-xl font-bold text-white">
        <span className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full bg-brand text-sm font-semibold text-night-950">
          {step}
        </span>
        {title}
      </h2>
      {subtitle && <p className="ml-11 mt-1 text-sm text-night-300">{subtitle}</p>}
    </div>
  );

  const postageChoices = [
    {
      value: 'print_label' as const,
      icon: Printer,
      title: 'Print our label',
      text: "We'll email you a free prepaid label to print at home",
    },
    {
      value: 'send_pack' as const,
      icon: Package,
      title: 'Send me a postage pack',
      text: "We'll post you a free prepaid packaging kit",
    },
  ];

  return (
    <div className="min-h-screen bg-night-950">
      <Header variant="minimal" />

      <div className="site-container pt-8 sm:pt-12">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">Checkout</h1>
            <p className="mt-2 text-night-300">A few details and your free postage is on its way.</p>
          </div>
          <button
            type="button"
            onClick={() => navigate(`/phone/${cartItem.deviceId}`)}
            className="link-underline text-sm"
          >
            ← Back to offers
          </button>
        </div>

        <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr),400px] lg:gap-12">
          {/* Form */}
          <form onSubmit={handleSubmit} className="order-2 space-y-10 lg:order-1">
            {error && (
              <div className="rounded-2xl border border-red-500/25 bg-red-500/10 p-4">
                <p className="text-sm text-red-400">{error}</p>
              </div>
            )}

            <section>
              {sectionHeading(1, 'Enter your details')}
              <div className="grid gap-4 sm:grid-cols-2">
                {textField('firstName', 'First name', { autoComplete: 'given-name' })}
                {textField('lastName', 'Last name', { autoComplete: 'family-name' })}
                {textField('email', 'Email', { type: 'email', autoComplete: 'email' })}
                {textField('phoneNumber', 'Phone number', { type: 'tel', autoComplete: 'tel' })}
              </div>
            </section>

            <section className="border-t border-white/[0.08] pt-10">
              {sectionHeading(2, 'Enter your address', 'Where we should send your postage label or pack.')}
              <div className="grid gap-4">
                {textField('streetAddress', 'Street address', { autoComplete: 'street-address' })}
                <div className="grid gap-4 sm:grid-cols-2">
                  {textField('city', 'City', { autoComplete: 'address-level2' })}
                  {textField('postcode', 'Postcode', { autoComplete: 'postal-code' })}
                </div>
              </div>
            </section>

            <section className="border-t border-white/[0.08] pt-10">
              {sectionHeading(3, 'Payment', "We'll send your payment directly to your UK bank account.")}
              <div className="mb-4 flex items-center justify-between rounded-2xl border border-brand bg-night-900 p-4">
                <div className="flex items-center gap-3">
                  <span className="flex h-10 w-10 items-center justify-center rounded-full bg-brand/15 text-white">
                    <Landmark className="h-5 w-5" />
                  </span>
                  <div>
                    <p className="font-semibold text-white">Bank transfer</p>
                    <p className="text-sm text-night-400">Paid straight into your account</p>
                  </div>
                </div>
                <span className="flex h-5 w-5 items-center justify-center rounded-full border border-brand bg-night-900">
                  <span className="h-2 w-2 rounded-full bg-night-900" />
                </span>
              </div>
              <div className="grid gap-4">
                {textField('accountHolderName', 'Account holder name', {
                  placeholder: 'Name as shown on your bank account',
                  autoComplete: 'name',
                })}
                <div className="grid gap-4 sm:grid-cols-2">
                  {textField('sortCode', 'Sort code', { placeholder: '00-00-00', maxLength: 8, inputMode: 'numeric' })}
                  {textField('accountNumber', 'Account number', {
                    placeholder: '8-digit account number',
                    maxLength: 8,
                    inputMode: 'numeric',
                  })}
                </div>
              </div>
            </section>

            <section className="border-t border-white/[0.08] pt-10">
              {sectionHeading(4, 'Postage', 'How would you like to send your device?')}
              <div className="grid gap-3 sm:grid-cols-2">
                {postageChoices.map(({ value, icon: Icon, title, text }) => {
                  const selected = postageOption === value;
                  return (
                    <button
                      key={value}
                      type="button"
                      onClick={() => setPostageOption(value)}
                      className={`flex items-start gap-3 rounded-2xl border p-4 text-left transition-colors ${
                        selected ? 'border-brand bg-night-900' : 'border-white/[0.08] bg-night-900 hover:border-white/20'
                      }`}
                      aria-pressed={selected}
                    >
                      <span
                        className={`flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full ${
                          selected ? 'bg-brand text-night-950' : 'bg-white/[0.04] text-night-300'
                        }`}
                      >
                        <Icon className="h-5 w-5" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block font-semibold text-white">{title}</span>
                        <span className="mt-0.5 block text-sm text-night-400">{text}</span>
                      </span>
                      <span
                        className={`mt-1 flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-full border ${
                          selected ? 'border-brand bg-night-900' : 'border-white/[0.12] bg-night-900'
                        }`}
                      >
                        {selected && <span className="h-2 w-2 rounded-full bg-night-900" />}
                      </span>
                    </button>
                  );
                })}
              </div>
            </section>

            <div className="border-t border-white/[0.08] pt-8">
              <button type="submit" disabled={submitting} className="btn-dark h-14 w-full text-base">
                {submitting ? (
                  <>
                    <Loader2 className="h-5 w-5 animate-spin" />
                    Processing order...
                  </>
                ) : (
                  <>Complete Your Order · £{Math.round(cartItem.price)}</>
                )}
              </button>
            </div>
          </form>

          {/* Summary */}
          <aside className="order-1 lg:order-2">
            <div className="space-y-4 lg:sticky lg:top-6">
              <div className="rounded-3xl bg-white/[0.04] p-5 sm:p-6">
                <div className="flex items-center justify-between">
                  <h2 className="text-lg font-bold text-white">Device details</h2>
                  <button
                    type="button"
                    onClick={handleRemoveDevice}
                    className="inline-flex items-center gap-1 text-sm font-medium text-night-400 transition-colors hover:text-red-200"
                  >
                    <Trash2 className="h-4 w-4" />
                    Remove
                  </button>
                </div>

                <div className="mt-4 flex items-center gap-4">
                  <div className="flex h-20 w-20 flex-shrink-0 items-center justify-center rounded-2xl bg-night-900 p-2">
                    <img
                      src={cartItem.deviceImage || FALLBACK_DEVICE_IMAGE}
                      alt={cartItem.deviceName}
                      className="h-full w-full object-contain"
                      onError={(e) => {
                        e.currentTarget.src = FALLBACK_DEVICE_IMAGE;
                      }}
                    />
                  </div>
                  <p className="font-bold leading-snug text-white">{cartItem.deviceName}</p>
                </div>

                <dl className="mt-5 space-y-2.5 border-t border-white/[0.08] pt-5 text-sm">
                  {[
                    ['Storage', cartItem.storage],
                    ['Condition', cartItem.condition],
                    ['Network', cartItem.network],
                    ['Postage', 'Free'],
                  ].map(([label, value]) => (
                    <div key={label} className="flex justify-between gap-4">
                      <dt className="text-night-400">{label}</dt>
                      <dd className="font-medium text-white">{value}</dd>
                    </div>
                  ))}
                </dl>

                <div className="mt-5 flex items-center justify-between gap-3 border-t border-white/[0.08] pt-5">
                  <span className="text-sm text-night-400">Selling to</span>
                  <span className="flex min-w-0 items-center gap-2">
                    {cartItem.recyclerLogo && (
                      <span className="flex h-8 w-8 flex-shrink-0 items-center justify-center overflow-hidden rounded-full border border-white/[0.08] bg-night-900">
                        <img src={cartItem.recyclerLogo} alt="" className="h-full w-full object-contain" />
                      </span>
                    )}
                    <span className="truncate font-semibold text-white">{cartItem.recyclerName}</span>
                  </span>
                </div>

                <div className="mt-5 flex items-end justify-between rounded-2xl bg-night-900 p-4">
                  <span className="text-sm font-medium text-night-300">Offered price</span>
                  <span className="text-3xl font-bold tracking-tight text-white">
                    £{Number(cartItem.price).toFixed(2)}
                  </span>
                </div>
              </div>

              <ul className="hidden space-y-3 rounded-3xl border border-white/[0.08] p-5 sm:block sm:p-6">
                {[
                  { icon: Truck, title: 'Free postage included', text: 'Tracked and prepaid' },
                  { icon: Banknote, title: 'Payment within 24 hours', text: 'Once your device is checked' },
                  { icon: ShieldCheck, title: 'Data securely wiped', text: 'To industry standards' },
                ].map(({ icon: Icon, title, text }) => (
                  <li key={title} className="flex items-center gap-3">
                    <span className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full bg-brand/15 text-white">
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
      </div>

      <Footer />
    </div>
  );
}
