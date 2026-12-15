import React, { useState, useRef, useEffect } from 'react';
import AuthShell from '../../components/AuthShell';
import { useNavigate, useLocation, useSearchParams } from 'react-router-dom';
import { API_BASE_URL } from '../../services/config';

const RESEND_SECONDS = 60;
const EMPTY_CODE = ['', '', '', '', '', ''];

type VerifiedState = { canLogin: boolean; message: string };

// Sellers land here after applying (or after trying to log in unverified) to enter
// the 6-digit code emailed to them. The email comes from router state or ?email=.
const RecyclerVerifyEmail: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const email: string = (location.state?.email || searchParams.get('email') || '').trim();
  const emailSent: boolean = location.state?.verificationEmailSent !== false;
  const fromLogin: boolean = Boolean(location.state?.fromLogin);

  const [otp, setOtp] = useState<string[]>(EMPTY_CODE);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(
    emailSent ? '' : 'We could not send your verification code. Please request a new one.'
  );
  const [notice, setNotice] = useState('');
  const [resendTimer, setResendTimer] = useState(emailSent ? RESEND_SECONDS : 0);
  const [verified, setVerified] = useState<VerifiedState | null>(null);
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  useEffect(() => {
    if (!email) navigate('/recycler/login', { replace: true });
  }, [email, navigate]);

  useEffect(() => {
    if (resendTimer <= 0) return;
    const timer = setTimeout(() => setResendTimer((t) => t - 1), 1000);
    return () => clearTimeout(timer);
  }, [resendTimer]);

  useEffect(() => {
    inputRefs.current[0]?.focus();
  }, []);

  const handleVerify = async (code: string) => {
    setIsLoading(true);
    setError('');
    setNotice('');

    try {
      const response = await fetch(`${API_BASE_URL}/auth/recycler/verify-email`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, otp: code }),
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Invalid code');
      }

      setVerified({ canLogin: Boolean(data.data?.canLogin), message: data.message });
    } catch (err) {
      setError((err instanceof Error && err.message) || 'Verification failed. Please try again.');
      setOtp(EMPTY_CODE);
      inputRefs.current[0]?.focus();
    } finally {
      setIsLoading(false);
    }
  };

  // Fill the boxes from a whole code (paste or phone autofill)
  const fillCode = (raw: string) => {
    const digits = raw.replace(/\D/g, '').slice(0, 6);
    if (!digits) return;

    const next = digits.split('');
    while (next.length < 6) next.push('');
    setOtp(next);
    setError('');
    if (digits.length === 6) handleVerify(digits);
    else inputRefs.current[digits.length]?.focus();
  };

  const handleChange = (index: number, value: string) => {
    let digits = value.replace(/\D/g, '');
    // Typing over a filled box gives two digits: keep the new one
    if (digits.length === 2 && otp[index]) digits = digits.replace(otp[index], '');
    if (digits.length > 1) {
      fillCode(digits);
      return;
    }
    if (value && !digits) return;

    const next = [...otp];
    next[index] = digits;
    setOtp(next);
    setError('');

    if (digits && index < 5) inputRefs.current[index + 1]?.focus();
    if (next.every((d) => d !== '')) handleVerify(next.join(''));
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !otp[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handlePaste = (e: React.ClipboardEvent) => {
    e.preventDefault();
    fillCode(e.clipboardData.getData('text'));
  };

  const handleResend = async () => {
    if (resendTimer > 0) return;

    setResendTimer(RESEND_SECONDS);
    setOtp(EMPTY_CODE);
    setError('');
    setNotice('');

    try {
      const response = await fetch(`${API_BASE_URL}/auth/recycler/resend-verification`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Failed to send a new code');
      }

      if (data.data?.alreadyVerified) {
        setVerified({ canLogin: Boolean(data.data?.canLogin), message: data.message });
        return;
      }

      setNotice('A new code has been sent to your email.');
      inputRefs.current[0]?.focus();
    } catch (err) {
      setError((err instanceof Error && err.message) || 'Failed to send a new code. Please try again.');
      setResendTimer(0);
    }
  };

  const goToLogin = () => navigate('/recycler/login', { state: { email } });

  if (verified) {
    return (
      <AuthShell
        title="Email verified"
        text={
          verified.canLogin
            ? 'You can now sign in.'
            : 'We will review your application and email you once it is approved, usually within 2 business days.'
        }
      >
        {verified.canLogin ? (
          <button type="button" onClick={goToLogin} className="btn-accent w-full">Sign in</button>
        ) : (
          <a href="/" className="link-underline text-sm">Back to home</a>
        )}
      </AuthShell>
    );
  }

  return (
    <AuthShell title="Verify your email" text={<>Enter the 6-digit code sent to <span className="break-all text-night-50">{email}</span>. It lasts 10 minutes.</>}>
      <div className="grid grid-cols-6 gap-2" onPaste={handlePaste}>
        {otp.map((digit, index) => (
          <input
            key={index}
            ref={(el) => (inputRefs.current[index] = el)}
            type="text"
            inputMode="numeric"
            autoComplete={index === 0 ? 'one-time-code' : 'off'}
            aria-label={`Digit ${index + 1}`}
            value={digit}
            onChange={(e) => handleChange(index, e.target.value)}
            onKeyDown={(e) => handleKeyDown(index, e)}
            disabled={isLoading}
            className="h-14 w-full min-w-0 rounded-xl border border-white/15 bg-night-900 text-center text-xl font-bold text-night-50 transition-colors focus:border-brand/70 focus:outline-none focus:ring-4 focus:ring-brand/10 disabled:opacity-50"
          />
        ))}
      </div>
      <p role="status" className={`mt-3 min-h-5 text-sm ${error ? 'text-red-400' : notice ? 'text-brand' : 'text-night-400'}`}>
        {error || notice || (isLoading ? 'Checking…' : '')}
      </p>

      <div className="mt-5 flex items-center justify-between text-sm">
        <button
          type="button"
          onClick={() => navigate(fromLogin ? '/recycler/login' : '/become-a-seller')}
          className="text-night-300 hover:text-white"
        >
          Back
        </button>
        <button
          type="button"
          onClick={handleResend}
          disabled={resendTimer > 0}
          className="text-brand hover:text-brand-200 disabled:text-night-500"
        >
          {resendTimer > 0 ? `Resend in ${resendTimer}s` : 'Resend code'}
        </button>
      </div>
    </AuthShell>
  );
};

export default RecyclerVerifyEmail;
