import { Loader2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import CodeInput from './CodeInput';
import { ApiFailure, sendCheckoutCode, VerifiedEmail, verifyCheckoutCode } from '../services/checkoutEmail';

interface CheckoutEmailProps {
  initialEmail: string;
  onVerified: (verified: VerifiedEmail) => void;
}

/** Checkout gate: the customer enters their email, then the 6-digit code sent to it. */
export default function CheckoutEmail({ initialEmail, onVerified }: CheckoutEmailProps) {
  const [email, setEmail] = useState(initialEmail);
  const [codeSentTo, setCodeSentTo] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [wait, setWait] = useState(0);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (wait <= 0) return;
    const timer = setTimeout(() => setWait((seconds) => seconds - 1), 1000);
    return () => clearTimeout(timer);
  }, [wait]);

  const sendCode = async (address: string, isResend = false) => {
    setBusy(true);
    setError('');
    setNotice('');
    try {
      setWait(await sendCheckoutCode(address));
      setCodeSentTo(address);
      setAttempt((count) => count + 1);
      if (isResend) setNotice('We’ve sent you a new code.');
    } catch (err) {
      const failure = err as ApiFailure;
      if (failure.data?.code === 'CODE_RECENTLY_SENT') {
        // A code is already on its way, so let them enter it.
        setWait(failure.data.data?.retryAfter ?? 45);
        setCodeSentTo(address);
        setNotice(failure.message || '');
      } else {
        setError(failure.message || 'We could not send the code. Please try again.');
      }
    } finally {
      setBusy(false);
    }
  };

  const checkCode = async (code: string) => {
    setBusy(true);
    setError('');
    setNotice('');
    try {
      onVerified(await verifyCheckoutCode(codeSentTo, code));
    } catch (err) {
      setError((err as ApiFailure).message || 'We could not check the code. Please try again.');
      setAttempt((count) => count + 1);
      setBusy(false);
    }
  };

  const messages = (
    <div aria-live="polite">
      {error && <p className="mt-3 text-sm text-red-600">{error}</p>}
      {notice && !error && <p className="mt-3 text-sm text-brand-700">{notice}</p>}
    </div>
  );

  if (!codeSentTo) {
    return (
      <form
        onSubmit={(e) => {
          e.preventDefault();
          sendCode(email.trim().toLowerCase());
        }}
      >
        <label htmlFor="checkout-email" className="field-label">
          Email
        </label>
        <div className="flex flex-col gap-3 sm:flex-row">
          <input
            id="checkout-email"
            type="email"
            name="email"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              setError('');
            }}
            autoComplete="email"
            placeholder="you@example.com"
            maxLength={254}
            required
            className="field h-12 sm:flex-1"
          />
          <button type="submit" disabled={busy} className="btn-accent h-12 sm:min-w-[150px]">
            {busy ? <Loader2 className="h-5 w-5 animate-spin" aria-label="Sending" /> : 'Send code'}
          </button>
        </div>
        {messages}
      </form>
    );
  }

  return (
    <div>
      <p className="mb-4 text-ink-700">
        Enter the 6-digit code we sent to <span className="break-words font-semibold text-ink-1000">{codeSentTo}</span>.
      </p>
      <CodeInput key={attempt} onComplete={checkCode} onEdit={() => setError('')} disabled={busy} />
      {messages}

      <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm">
        {wait > 0 ? (
          <span className="text-ink-600">Send a new code in {wait}s</span>
        ) : (
          <button type="button" onClick={() => sendCode(codeSentTo, true)} disabled={busy} className="link-underline">
            Send a new code
          </button>
        )}
        <button
          type="button"
          onClick={() => {
            setCodeSentTo('');
            setError('');
            setNotice('');
          }}
          disabled={busy}
          className="link-underline"
        >
          Use a different email
        </button>
      </div>
      <p className="mt-4 text-sm text-ink-500">The code works for 10 minutes. Can’t see it? Check your spam folder.</p>
    </div>
  );
}
