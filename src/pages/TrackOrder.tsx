import { Check, Loader2, Mail, Package, X } from 'lucide-react';
import { FormEvent, lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import Breadcrumbs from '../components/Breadcrumbs';
import Footer from '../components/Footer';
import Header from '../components/Header';
import PageExtras from '../components/page/PageExtras';
import PageHeading from '../components/page/PageHeading';
import PostageNotes from '../components/PostageNotes';
import { devicePicture, onDeviceImageError } from '../data/deviceImages';
import { offerFacts } from '../data/offer';
import { COMPLETED, REVALUED } from '../data/orderStatuses';
import Seo, { Crumb } from '../seo/Seo';
import { getTrackedOrder, tellRecyclerSent, TrackedOrder } from '../services/tracking';

const TermsModal = lazy(() => import('../components/TermsModal'));

const CRUMBS: Crumb[] = [
  { name: 'Home', path: '/' },
  { name: 'Track Order', path: '/track-order' },
];

const day = (value: string) =>
  new Date(value).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Europe/London' });

const errorText = (error: unknown) =>
  (error as { message?: string })?.message || 'Something went wrong. Please try again.';

/** Orders that won't end in a payment. What happens to them is explained at the top instead. */
const NO_JOURNEY = ['cancelled', 'test', 'return_requested', 'returned', 'revalue_rejected'];

/** The journey every phone makes. Anything else, such as a new offer, is explained above it. */
function Stages({ order }: { order: TrackedOrder }) {
  const received = Boolean(order.receivedAt);
  const paid = order.status.name === COMPLETED;
  const sent = order.sent?.answer === 'yes' || received || paid;
  const stages = [
    { title: 'Order placed', done: true, text: day(order.placedAt) },
    ...(order.postageOption === 'send_pack'
      ? [
          {
            title: 'Postage pack sent to you',
            done: order.status.name !== 'pending_pack',
            text: order.packSentAt ? day(order.packSentAt) : order.status.name === 'pending_pack' ? `${order.recycler.name} is getting it ready` : '',
          },
        ]
      : []),
    {
      title: 'Phone sent',
      done: sent,
      text: order.sent?.answer === 'yes' ? `You told us on ${day(order.sent.at)}` : sent ? '' : order.status.name === 'pending_pack' ? 'Post it when your pack arrives' : 'Waiting for you to post it',
    },
    {
      title: `Received by ${order.recycler.name}`,
      done: received || paid,
      text: order.receivedAt ? day(order.receivedAt) : paid ? '' : 'They’ll check it when it arrives',
    },
    {
      title: 'Paid',
      done: paid,
      text: paid ? (order.completedAt ? day(order.completedAt) : '') : `£${order.amount.toFixed(2)} to your bank account`,
    },
  ];
  const current = stages.findIndex((stage) => !stage.done);

  return (
    <ol>
      {stages.map(({ title, done, text }, index) => (
        <li key={title} className="relative flex gap-4 pb-8 last:pb-0" aria-current={index === current ? 'step' : undefined}>
          {index < stages.length - 1 && (
            <span
              aria-hidden="true"
              className={`absolute bottom-0 left-5 top-10 -ml-px w-0.5 ${stages[index + 1].done ? 'bg-brand' : 'bg-ink-200'}`}
            />
          )}
          <span
            className={`relative flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full text-sm font-bold ${
              done
                ? 'bg-brand text-white'
                : index === current
                  ? 'border-2 border-brand bg-white text-brand-700'
                  : 'border-2 border-ink-200 bg-white text-ink-500'
            }`}
          >
            {done ? <Check aria-label="Done" className="h-5 w-5" strokeWidth={3} /> : index + 1}
          </span>
          <div className="min-w-0 pt-2">
            <p className={`font-semibold leading-snug ${done || index === current ? 'text-ink-1000' : 'text-ink-500'}`}>{title}</p>
            {text && <p className="mt-0.5 text-sm text-ink-600">{text}</p>}
          </div>
        </li>
      ))}
    </ol>
  );
}

interface SentQuestionProps {
  order: TrackedOrder;
  /** The answer picked in an email. It's highlighted, but only a press here saves it. */
  suggested: string | null;
  onChange: (order: TrackedOrder) => void;
}

function SentQuestion({ order, suggested, onChange }: SentQuestionProps) {
  const [saving, setSaving] = useState<'yes' | 'no' | 'tracking' | null>(null);
  const [error, setError] = useState('');
  const [trackingNumber, setTrackingNumber] = useState(order.trackingNumber);
  const answer = order.sent?.answer;

  const save = async (next: 'yes' | 'no', tracking?: string) => {
    setSaving(tracking === undefined ? next : 'tracking');
    setError('');
    try {
      onChange(await tellRecyclerSent(order.orderNumber, next, tracking));
    } catch (failure) {
      setError(errorText(failure));
    } finally {
      setSaving(null);
    }
  };

  const highlighted = answer || (suggested === 'no' ? 'no' : 'yes');

  return (
    <section className="rounded-3xl border-2 border-brand bg-white p-5 sm:p-7" aria-labelledby="sent-question">
      <h2 id="sent-question" className="text-xl font-bold tracking-tight text-ink-1000 sm:text-2xl">
        {answer === 'yes' ? 'Thanks for telling us' : 'Have you sent your phone?'}
      </h2>
      <p className="mt-2 text-ink-600">
        {answer === 'yes'
          ? `We’ve told ${order.recycler.name} to look out for it. We’ll email you when it arrives.`
          : answer === 'no'
            ? 'No problem. Come back and press yes once you’ve posted it.'
            : `Your answer helps ${order.recycler.name} know when to expect it.`}
      </p>

      <div role="group" aria-labelledby="sent-question" className="mt-5 grid gap-3 sm:grid-cols-2">
        {(
          [
            ['yes', 'Yes, I’ve sent my device', Check],
            ['no', 'No, I haven’t sent my device', X],
          ] as const
        ).map(([value, label, Icon]) => (
          <button
            key={value}
            type="button"
            onClick={() => save(value)}
            disabled={saving !== null || answer === value}
            aria-pressed={answer === value}
            className={`${highlighted === value ? 'btn-accent' : 'btn-outline'} min-h-12 px-4 disabled:opacity-100`}
          >
            {saving === value ? (
              <Loader2 aria-hidden="true" className="h-4 w-4 animate-spin" />
            ) : (
              <Icon aria-hidden="true" className="h-4 w-4" />
            )}
            {label}
          </button>
        ))}
      </div>

      {answer === 'yes' && (
        <form
          onSubmit={(event) => {
            event.preventDefault();
            save('yes', trackingNumber.trim());
          }}
          className="mt-5 border-t border-ink-200 pt-5"
        >
          <label htmlFor="tracking-number" className="field-label">
            Postage tracking number <span className="font-normal text-ink-500">(optional, it’s on your receipt)</span>
          </label>
          <div className="flex flex-col gap-3 sm:flex-row">
            <input
              id="tracking-number"
              value={trackingNumber}
              onChange={(event) => setTrackingNumber(event.target.value)}
              maxLength={40}
              autoComplete="off"
              className="field uppercase"
            />
            <button
              type="submit"
              disabled={saving !== null || !trackingNumber.trim() || trackingNumber.trim().toUpperCase() === order.trackingNumber}
              className="btn-outline flex-shrink-0"
            >
              {saving === 'tracking' && <Loader2 aria-hidden="true" className="h-4 w-4 animate-spin" />}
              {order.trackingNumber && trackingNumber.trim().toUpperCase() === order.trackingNumber ? 'Saved' : 'Save'}
            </button>
          </div>
        </form>
      )}

      {error && (
        <p role="alert" className="mt-4 rounded-xl bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
          {error}
        </p>
      )}
    </section>
  );
}

export default function TrackOrder() {
  const [params, setParams] = useSearchParams();
  const asked = (params.get('order') || '').trim();
  const [input, setInput] = useState(asked);
  const [order, setOrder] = useState<TrackedOrder | null>(null);
  const [loading, setLoading] = useState(false);
  const [readingTerms, setReadingTerms] = useState(false);
  const [error, setError] = useState('');
  const result = useRef<HTMLDivElement>(null);

  const load = useCallback(async (orderNumber: string) => {
    setLoading(true);
    setError('');
    try {
      setOrder(await getTrackedOrder(orderNumber));
    } catch (failure) {
      setOrder(null);
      setError(errorText(failure));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!asked) return;
    setInput(asked);
    load(asked);
  }, [asked, load]);

  const loadedNumber = order?.orderNumber;
  useEffect(() => {
    if (loadedNumber) result.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, [loadedNumber]);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const orderNumber = input.trim().replace(/^#/, '').toUpperCase();
    if (!orderNumber) return setError('Enter your order number');
    if (orderNumber === asked) load(orderNumber);
    else setParams({ order: orderNumber });
  };

  const onItsWay = order?.canAnswer && order.sent?.answer === 'yes';
  const heading = onItsWay ? 'Your phone is on its way' : order?.status.title || order?.status.label;

  return (
    <div className="min-h-screen bg-white">
      <Seo
        title="Track Your Order | Recycle My Device"
        description="Enter your order number to see where your phone is, tell the recycler you’ve sent it and check when you’ll be paid."
        path="/track-order"
        crumbs={CRUMBS}
      />
      <Header />

      <main>
        <section className="site-container pt-6">
          <div className="rounded-4xl bg-brand-100 px-6 py-10 sm:px-12 sm:py-14">
            <Breadcrumbs crumbs={CRUMBS} />
            <h1 className="mt-4 text-3xl font-bold tracking-tight text-ink-1000 sm:text-4xl lg:text-5xl">
              <PageHeading>Track your order</PageHeading>
            </h1>
            <p className="mt-4 max-w-2xl text-base leading-relaxed text-ink-600 sm:text-lg">
              Enter your order number to see where your phone is. It’s in your order email and looks like{' '}
              <span className="font-mono font-semibold text-ink-1000">A1B2C3</span>.
            </p>

            <form onSubmit={submit} className="mt-7 flex max-w-xl flex-col gap-3 sm:flex-row">
              <label htmlFor="order-number" className="sr-only">
                Order number
              </label>
              <input
                id="order-number"
                value={input}
                onChange={(event) => setInput(event.target.value)}
                placeholder="Order number"
                autoComplete="off"
                autoCapitalize="characters"
                spellCheck={false}
                maxLength={12}
                className="field rounded-full px-6 font-mono text-base uppercase placeholder:font-sans placeholder:normal-case"
              />
              <button type="submit" disabled={loading} className="btn-accent min-h-12 flex-shrink-0 px-8">
                {loading && <Loader2 aria-hidden="true" className="h-4 w-4 animate-spin" />}
                Track order
              </button>
            </form>
            {error && (
              <p role="alert" className="mt-4 max-w-xl rounded-xl bg-white px-4 py-3 text-sm font-medium text-red-700">
                {error}
              </p>
            )}
          </div>
        </section>

        <div ref={result} className="scroll-mt-24" aria-live="polite">
          {order && (
            <div className="site-container grid gap-8 pt-10 sm:pt-12 lg:grid-cols-[1.4fr,1fr] lg:gap-10">
              <div className="space-y-6">
                <section className="rounded-3xl bg-ink-100 p-5 sm:p-7" aria-label="Where your order is now">
                  <p className="text-sm font-medium text-ink-600">
                    Order <span className="font-mono font-semibold text-ink-1000">{order.orderNumber}</span>
                  </p>
                  <h2 className="mt-1 text-2xl font-bold tracking-tight text-ink-1000 sm:text-3xl">{heading}</h2>
                  {order.status.description && !onItsWay && <p className="mt-2 text-ink-600">{order.status.description}</p>}
                  {order.status.nextSteps && !onItsWay && (
                    <p className="mt-4 rounded-2xl bg-white px-4 py-3 text-sm text-ink-700">
                      <span className="font-semibold text-ink-1000">What’s next:</span> {order.status.nextSteps}
                    </p>
                  )}
                  {order.status.name === REVALUED && (
                    <p className="mt-3 flex items-start gap-2 rounded-2xl bg-white px-4 py-3 text-sm text-ink-700">
                      <Mail aria-hidden="true" className="mt-0.5 h-4 w-4 flex-shrink-0 text-brand-700" />
                      We’ve emailed you a link to see the new price. You can accept it or ask for your phone back.
                    </p>
                  )}
                </section>

                {order.canAnswer && (
                  <SentQuestion key={order.orderNumber} order={order} suggested={params.get('sent')} onChange={setOrder} />
                )}

                {order.canAnswer && order.sent?.answer !== 'yes' && (
                  <PostageNotes title="Posting your phone" lines={['dropOff', 'cover', 'moreCover']} />
                )}

                {!NO_JOURNEY.includes(order.status.name) && (
                  <section className="card rounded-3xl p-5 sm:p-7" aria-labelledby="progress-heading">
                    <h2 id="progress-heading" className="mb-6 text-xl font-bold tracking-tight text-ink-1000">
                      Your phone’s journey
                    </h2>
                    <Stages order={order} />
                  </section>
                )}
              </div>

              <aside className="card h-fit rounded-3xl p-5 sm:p-7">
                <div className="flex items-center gap-4">
                  <span className="flex h-20 w-20 flex-shrink-0 items-center justify-center rounded-2xl bg-ink-100">
                    <img
                      {...devicePicture(order.device.image, '80px')}
                      alt=""
                      className="h-full w-full object-contain"
                      onError={onDeviceImageError}
                    />
                  </span>
                  <div className="min-w-0">
                    <p className="font-bold text-ink-1000">{order.device.name}</p>
                    <p className="mt-0.5 text-sm text-ink-600">
                      {[order.storage, order.condition && `${order.condition} condition`].filter(Boolean).join(' · ')}
                    </p>
                  </div>
                </div>
                <dl className="mt-6 divide-y divide-ink-200 border-y border-ink-200 text-sm">
                  {[
                    ['Selling to', order.recycler.name],
                    ...offerFacts(order.offerTerms || undefined),
                    ['Postage', order.postageOption === 'send_pack' ? 'Pack sent to you' : 'Label to print'],
                    ['Order placed', day(order.placedAt)],
                    ...(order.trackingNumber ? [['Tracking number', order.trackingNumber]] : []),
                  ].map(([label, value]) => (
                    <div key={label} className="flex items-start justify-between gap-4 py-3">
                      <dt className="text-ink-600">{label}</dt>
                      <dd className="min-w-0 text-right font-semibold text-ink-1000 [overflow-wrap:anywhere]">{value}</dd>
                    </div>
                  ))}
                </dl>
                {order.condition && order.offerTerms?.conditionMeaning && (
                  <div className="mt-4 rounded-2xl bg-ink-100 p-4 text-sm">
                    <p className="font-semibold text-ink-1000">What counts as {order.condition.toLowerCase()} for {order.recycler.name}</p>
                    <p className="mt-1 whitespace-pre-line leading-relaxed text-ink-700">{order.offerTerms.conditionMeaning}</p>
                  </div>
                )}
                {order.recycler.id && (
                  <button type="button" onClick={() => setReadingTerms(true)} className="mt-3 text-sm font-semibold text-brand-700 underline underline-offset-2">
                    {order.recycler.name}’s terms
                  </button>
                )}
                {readingTerms && order.recycler.id && (
                  <Suspense fallback={null}>
                    <TermsModal
                      recyclerId={order.recycler.id}
                      name={order.recycler.name}
                      version={order.termsVersion || undefined}
                      offer={order.offerTerms || undefined}
                      onClose={() => setReadingTerms(false)}
                    />
                  </Suspense>
                )}
                <div className="mt-5 flex items-end justify-between gap-3">
                  <span className="text-sm font-medium text-ink-600">Price</span>
                  <span className="text-3xl font-bold tracking-tight text-ink-1000">£{order.amount.toFixed(2)}</span>
                </div>
                {order.status.name === COMPLETED && (
                  <Link to={`/review?order=${order.orderNumber}`} className="btn-accent mt-6 w-full">
                    Leave a review
                  </Link>
                )}
                <Link to="/contact" className="btn-outline mt-3 w-full">
                  Get help with this order
                </Link>
              </aside>
            </div>
          )}
        </div>

        {!order && !loading && (
          <section className="site-container pt-10 sm:pt-14">
            <div className="grid gap-4 md:grid-cols-2">
              <div className="rounded-2xl bg-ink-100 p-6">
                <Mail aria-hidden="true" className="h-6 w-6 text-brand-700" />
                <h2 className="mt-3 font-bold text-ink-1000">Where’s my order number?</h2>
                <p className="mt-1.5 text-sm leading-relaxed text-ink-600">
                  It’s in the email we sent when you placed your order, and on the page you saw straight after. Check your junk
                  folder if you can’t find it, or <Link to="/contact" className="link-underline">contact us</Link>.
                </p>
              </div>
              <div className="rounded-2xl bg-ink-100 p-6">
                <Package aria-hidden="true" className="h-6 w-6 text-brand-700" />
                <h2 className="mt-3 font-bold text-ink-1000">Posted your phone?</h2>
                <p className="mt-1.5 text-sm leading-relaxed text-ink-600">
                  Enter your order number and press “Yes, I’ve sent my device”. The recycler will know to look out for it.
                </p>
              </div>
            </div>
          </section>
        )}
        <PageExtras />
      </main>

      <Footer />
    </div>
  );
}
