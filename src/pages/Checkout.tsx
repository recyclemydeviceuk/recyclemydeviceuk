import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Banknote, Check, Landmark, Loader2, Package, Printer, ShieldCheck, Trash2, Truck } from 'lucide-react';
import AcceptTerms from '../components/AcceptTerms';
import Header from '../components/Header';
import { phonePath } from '../seo/phones';
import Footer from '../components/Footer';
import CheckoutEmail from '../components/CheckoutEmail';
import PostageNotes from '../components/PostageNotes';
import { devicePicture, onDeviceImageError } from '../data/deviceImages';
import { useCart } from '../contexts/CartContext';
import { orderAPI } from '../services/api';
import { trackCheckoutStart } from '../services/analytics';
import { ApiResult } from '../services/apiTypes';
import { ApiFailure, loadVerifiedEmail, saveVerifiedEmail, VerifiedEmail } from '../services/checkoutEmail';
import Seo from '../seo/Seo';
import { conditionText, offerFacts, paidLabel } from '../data/offer';
import { usePublicTerms } from '../hooks/usePublicTerms';


export default function Checkout() {
  const navigate = useNavigate();
  const { cartItem, removeFromCart, clearCart } = useCart();

  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    phoneNumber: '',
    streetAddress: '',
    city: '',
    postcode: '',
    orderNotes: '',
    accountHolderName: '',
    sortCode: '',
    accountNumber: '',
  });

  // Nothing past step 1 is shown until the email is verified
  const [verifiedEmail, setVerifiedEmail] = useState<VerifiedEmail | null>(loadVerifiedEmail);
  const errorRef = useRef<HTMLDivElement>(null);
  const [lastEmail, setLastEmail] = useState(verifiedEmail?.email || '');

  const [postageOption, setPostageOption] = useState<'print_label' | 'send_pack'>('print_label');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [orderCompleted, setOrderCompleted] = useState(false);
  const [agreed, setAgreed] = useState(false);
  const [termsOpen, setTermsOpen] = useState(false);
  const { data: recyclerTerms, failed: termsFailed } = usePublicTerms(cartItem?.recyclerId);
  const offer = recyclerTerms?.offer;
  const labelOk = offer?.postageLabel !== false;
  const packOk = offer?.postagePack !== false;

  // Count the start of the checkout, once per chosen offer
  useEffect(() => {
    if (!cartItem) return;
    const { deviceName, brand, category, storage, condition, recyclerName, price } = cartItem;
    trackCheckoutStart({ name: deviceName, brand, category, storage, condition }, recyclerName, price);
  }, [cartItem]);

  // Only the postage this recycler offers
  useEffect(() => {
    if (postageOption === 'print_label' && !labelOk && packOk) setPostageOption('send_pack');
    if (postageOption === 'send_pack' && !packOk && labelOk) setPostageOption('print_label');
  }, [labelOk, packOk, postageOption]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleVerified = (verified: VerifiedEmail) => {
    saveVerifiedEmail(verified);
    setVerifiedEmail(verified);
    setLastEmail(verified.email);
    setError(null);
    // Carry on at the first field still to fill in
    requestAnimationFrame(() => {
      const inputs = document.querySelectorAll<HTMLInputElement>('#checkout-form input');
      Array.from(inputs).find((input) => !input.value)?.focus();
    });
  };

  const askForEmailAgain = () => {
    saveVerifiedEmail(null);
    setVerifiedEmail(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!cartItem || !verifiedEmail) return;
    if (!agreed) {
      setError(`Please tick to accept ${cartItem.recyclerName}’s terms and conditions.`);
      return;
    }

    setSubmitting(true);
    setError(null);

    try {
      // Prepare order data
      const orderData = {
        deviceId: cartItem.deviceId,
        recyclerId: cartItem.recyclerId,
        deviceCondition: cartItem.condition.toLowerCase(),
        storage: cartItem.storage,
        postageOption,
        amount: cartItem.price,
        customerName: `${formData.firstName} ${formData.lastName}`,
        customerEmail: verifiedEmail.email,
        emailToken: verifiedEmail.emailToken,
        customerPhone: formData.phoneNumber,
        address: formData.streetAddress,
        city: formData.city,
        postcode: formData.postcode,
        deviceNotes: formData.orderNotes,
        acceptedTerms: agreed,
      };

      // Submit order to backend
      const response = (await orderAPI.createOrder(orderData)) as unknown as ApiResult<{
        orderNumber: string;
        orderId: string;
      }>;
      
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
          email: verifiedEmail.email,
          customerName: `${formData.firstName} ${formData.lastName}`,
          storage: cartItem.storage,
          condition: cartItem.condition,
          postageOption,
          customerPhone: formData.phoneNumber,
          shippingAddress: `${formData.streetAddress}, ${formData.city}, ${formData.postcode}`,
        };
        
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
    } catch (err) {
      const failure = err as ApiFailure;
      if (failure.data?.code === 'EMAIL_NOT_VERIFIED') {
        // The proof ran out while they were filling in the form. Everything typed so far is kept.
        askForEmailAgain();
        setError('Please confirm your email once more. Everything else you entered is saved.');
      } else {
        setError(failure.message || 'Failed to submit order. Please try again.');
      }
      // On phones the message sits below the device summary, so scroll to it rather than to the top
      requestAnimationFrame(() => errorRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' }));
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
      <h2 className="flex items-center gap-3 text-xl font-bold text-ink-1000">
        <span className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full bg-brand text-sm font-semibold text-white">
          {step}
        </span>
        {title}
      </h2>
      {subtitle && <p className="ml-11 mt-1 text-sm text-ink-600">{subtitle}</p>}
    </div>
  );

  const postageChoices = [
    {
      value: 'print_label' as const,
      icon: Printer,
      title: 'Print our label',
      text: 'We’ll email you a free prepaid label within 24 hours',
    },
    {
      value: 'send_pack' as const,
      icon: Package,
      title: 'Send me a postage pack',
      text: 'We’ll dispatch your free pack the next working day',
    },
  ].filter(({ value }) => (value === 'print_label' ? labelOk : packOk));
  const facts = offerFacts(offer);
  const paid = paidLabel(offer?.payPeriod);
  // The summary's link opens the terms beside the tick box
  const termsLink = (
    <button
      type="button"
      onClick={() => {
        setTermsOpen(true);
        document.getElementById('accept-terms')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }}
      className="font-semibold text-brand-700 underline underline-offset-2 hover:text-brand-800"
    >
      Read {cartItem.recyclerName}’s terms
    </button>
  );

  return (
    <div className="min-h-screen bg-white">
      <Seo title="Checkout | Recycle My Device" description="Checkout" path="/checkout" noindex />
      <Header variant="minimal" />

      <div className="site-container pt-8 sm:pt-12">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-ink-1000 sm:text-4xl">Checkout</h1>
            <p className="mt-2 text-ink-600">A few details and your free postage is on its way.</p>
          </div>
          <button
            type="button"
            onClick={() => navigate(phonePath({ name: cartItem.deviceName, slug: cartItem.deviceSlug }))}
            className="link-underline text-sm"
          >
            ← Back to offers
          </button>
        </div>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1fr),400px] lg:gap-12">
          <div className="order-2 space-y-10 lg:order-1">
            {error && (
              <div ref={errorRef} className="rounded-2xl border border-red-200 bg-red-50 p-4" role="alert">
                <p className="text-sm text-red-600">{error}</p>
              </div>
            )}

            <section>
              {sectionHeading(
                1,
                'Confirm your email',
                verifiedEmail ? undefined : 'We send your free postage label and payment updates here, so we check it first.',
              )}
              {verifiedEmail ? (
                <div className="flex items-center gap-3 rounded-2xl border-2 border-brand bg-white p-4">
                  <span className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full bg-brand text-white">
                    <Check className="h-5 w-5" strokeWidth={3} />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-semibold text-ink-1000">{verifiedEmail.email}</p>
                    <p className="text-sm text-brand-700">Email confirmed</p>
                  </div>
                  <button type="button" onClick={askForEmailAgain} className="link-underline text-sm">
                    Change
                  </button>
                </div>
              ) : (
                <div className="card p-5 sm:p-6">
                  <CheckoutEmail initialEmail={lastEmail} onVerified={handleVerified} />
                </div>
              )}
            </section>

            {!verifiedEmail && (
              <ol className="space-y-4 border-t border-ink-200 pt-8" aria-label="Next steps">
                {['Your details', 'Your address', 'Payment', 'Postage'].map((title, index) => (
                  <li key={title} className="flex items-center gap-3 text-lg font-semibold text-ink-400">
                    <span className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full bg-ink-100 text-sm">
                      {index + 2}
                    </span>
                    {title}
                  </li>
                ))}
              </ol>
            )}

            {/* The rest of the form */}
            {verifiedEmail && (
              <form id="checkout-form" onSubmit={handleSubmit} className="space-y-10">
                <section className="border-t border-ink-200 pt-10">
                  {sectionHeading(2, 'Enter your details')}
                  <div className="grid gap-4 sm:grid-cols-2">
                    {textField('firstName', 'First name', { autoComplete: 'given-name' })}
                    {textField('lastName', 'Last name', { autoComplete: 'family-name' })}
                    <div className="sm:col-span-2">
                      {textField('phoneNumber', 'Phone number', { type: 'tel', autoComplete: 'tel' })}
                    </div>
                  </div>
                </section>

                <section className="border-t border-ink-200 pt-10">
                  {sectionHeading(3, 'Enter your address', 'Where we should send your postage label or pack.')}
                  <div className="grid gap-4">
                    {textField('streetAddress', 'Street address', { autoComplete: 'street-address' })}
                    <div className="grid gap-4 sm:grid-cols-2">
                      {textField('city', 'City', { autoComplete: 'address-level2' })}
                      {textField('postcode', 'Postcode', { autoComplete: 'postal-code' })}
                    </div>
                  </div>
                </section>

                <section className="border-t border-ink-200 pt-10">
                  {sectionHeading(4, 'Payment', "We'll send your payment directly to your UK bank account.")}
                  <div className="mb-4 flex items-center justify-between rounded-2xl border-2 border-brand bg-white p-4">
                    <div className="flex items-center gap-3">
                      <span className="flex h-10 w-10 items-center justify-center rounded-full bg-brand-100 text-brand-700">
                        <Landmark className="h-5 w-5" />
                      </span>
                      <div>
                        <p className="font-semibold text-ink-1000">Bank transfer</p>
                        <p className="text-sm text-ink-500">Paid straight into your account</p>
                      </div>
                    </div>
                    <span className="flex h-5 w-5 items-center justify-center rounded-full border-2 border-brand bg-brand">
                      <span className="h-2 w-2 rounded-full bg-white" />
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

                <section className="border-t border-ink-200 pt-10">
                  {sectionHeading(5, 'Postage', 'How would you like to send your device?')}
                  <div className={`grid gap-3 ${postageChoices.length > 1 ? 'sm:grid-cols-2' : ''}`}>
                    {postageChoices.map(({ value, icon: Icon, title, text }) => {
                      const selected = postageOption === value;
                      return (
                        <button
                          key={value}
                          type="button"
                          onClick={() => setPostageOption(value)}
                          className={`flex items-start gap-3 rounded-2xl border-2 p-4 text-left transition-colors ${
                            selected ? 'border-brand bg-white' : 'border-ink-200 bg-white hover:border-ink-400'
                          }`}
                          aria-pressed={selected}
                        >
                          <span
                            className={`flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full ${
                              selected ? 'bg-brand text-white' : 'bg-ink-100 text-ink-600'
                            }`}
                          >
                            <Icon className="h-5 w-5" />
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="block font-semibold text-ink-1000">{title}</span>
                            <span className="mt-0.5 block text-sm text-ink-500">{text}</span>
                          </span>
                          <span
                            className={`mt-1 flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-full border-2 ${
                              selected ? 'border-brand bg-brand' : 'border-ink-300 bg-white'
                            }`}
                          >
                            {selected && <span className="h-2 w-2 rounded-full bg-white" />}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                  <PostageNotes title="Posting your phone" lines={['dropOff', 'cover', 'moreCover']} className="mt-4" />
                </section>

                <div className="border-t border-ink-200 pt-8">
                  <AcceptTerms
                    name={cartItem.recyclerName}
                    terms={recyclerTerms ? recyclerTerms.terms : termsFailed ? null : undefined}
                    agreed={agreed}
                    onAgree={setAgreed}
                    open={termsOpen}
                    onToggle={() => setTermsOpen(!termsOpen)}
                  />
                  <button type="submit" disabled={submitting} className="btn-accent h-14 w-full text-base">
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
            )}
          </div>

          {/* Summary */}
          <aside className="order-1 lg:order-2">
            <div className="space-y-4 lg:sticky lg:top-6">
              <div className="rounded-3xl bg-ink-100 p-5 sm:p-6">
                <div className="flex items-center justify-between">
                  <h2 className="text-lg font-bold text-ink-1000">Device details</h2>
                  <button
                    type="button"
                    onClick={handleRemoveDevice}
                    className="inline-flex items-center gap-1 text-sm font-medium text-ink-500 transition-colors hover:text-red-600"
                  >
                    <Trash2 className="h-4 w-4" />
                    Remove
                  </button>
                </div>

                <div className="mt-4 flex items-center gap-4">
                  <div className="flex h-20 w-20 flex-shrink-0 items-center justify-center rounded-2xl bg-white">
                    <img
                      {...devicePicture(cartItem.deviceImage, '96px')}
                      alt={cartItem.deviceName}
                      className="h-full w-full object-contain"
                      onError={onDeviceImageError}
                    />
                  </div>
                  <p className="font-bold leading-snug text-ink-1000">{cartItem.deviceName}</p>
                </div>

                <dl className="mt-5 space-y-2.5 border-t border-ink-200 pt-5 text-sm">
                  {[
                    ['Storage', cartItem.storage],
                    ['Condition', cartItem.condition],
                    ['Postage', 'Free'],
                  ].map(([label, value]) => (
                    <div key={label} className="flex justify-between gap-4">
                      <dt className="text-ink-500">{label}</dt>
                      <dd className="font-medium text-ink-1000">{value}</dd>
                    </div>
                  ))}
                </dl>
                {recyclerTerms && conditionText(offer, cartItem.condition, recyclerTerms.conditions).text && (
                  <div className="mt-4 rounded-xl bg-white p-3 text-xs leading-relaxed text-ink-700">
                    <p className="font-semibold text-ink-1000">What counts as {cartItem.condition.toLowerCase()}?</p>
                    <p className="mt-1 whitespace-pre-line">{conditionText(offer, cartItem.condition, recyclerTerms.conditions).text}</p>
                  </div>
                )}

                <div className="mt-5 flex items-center justify-between gap-3 border-t border-ink-200 pt-5">
                  <span className="text-sm text-ink-500">Selling to</span>
                  <span className="flex min-w-0 items-center gap-2">
                    {cartItem.recyclerLogo && (
                      <span className="flex h-8 w-8 flex-shrink-0 items-center justify-center overflow-hidden rounded-full border border-ink-200 bg-white">
                        <img src={cartItem.recyclerLogo} alt="" width={40} height={40} className="h-full w-full object-contain" />
                      </span>
                    )}
                    <span className="truncate font-semibold text-ink-1000">{cartItem.recyclerName}</span>
                  </span>
                </div>

                {facts.length > 0 && (
                  <dl className="mt-4 grid grid-cols-3 gap-2">
                    {facts.map(([label, value]) => (
                      <div key={label} className="min-w-0 rounded-xl bg-white px-3 py-2">
                        <dt className="truncate text-[11px] font-medium text-ink-500">{label === 'Return if re-valued' ? 'Returns' : label}</dt>
                        <dd className="text-sm font-semibold text-ink-1000">{value}</dd>
                      </div>
                    ))}
                  </dl>
                )}
                <p className="mt-3 text-sm">{termsLink}</p>

                <div className="mt-5 flex items-end justify-between rounded-2xl bg-white p-4">
                  <span className="text-sm font-medium text-ink-600">Offered price</span>
                  <span className="text-3xl font-bold tracking-tight text-ink-1000">
                    £{Number(cartItem.price).toFixed(2)}
                  </span>
                </div>
              </div>

              <ul className="hidden space-y-3 rounded-3xl border border-ink-200 p-5 sm:block sm:p-6">
                {[
                  { icon: Truck, title: 'Free postage included', text: 'Tracked and prepaid' },
                  { icon: Banknote, title: paid || 'Paid by bank transfer', text: 'Once your device is checked' },
                  { icon: ShieldCheck, title: 'Data securely wiped', text: 'To industry standards' },
                ].map(({ icon: Icon, title, text }) => (
                  <li key={title} className="flex items-center gap-3">
                    <span className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full bg-brand-100 text-brand-700">
                      <Icon className="h-5 w-5" />
                    </span>
                    <span>
                      <span className="block text-sm font-semibold text-ink-1000">{title}</span>
                      <span className="block text-xs text-ink-500">{text}</span>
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
