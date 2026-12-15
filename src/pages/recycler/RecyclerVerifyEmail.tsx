import React, { useState, useRef, useEffect } from 'react';
import { useNavigate, useLocation, useSearchParams } from 'react-router-dom';
import { ArrowLeft, CheckCircle, MailCheck, RefreshCw } from 'lucide-react';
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

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="bg-white rounded-3xl shadow-xl border border-gray-200 p-8">
          {verified ? (
            <div className="text-center py-4">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-green-100 rounded-full mb-4">
                <CheckCircle className="w-9 h-9 text-[#1b981b]" />
              </div>
              <h1 className="text-2xl font-bold text-gray-800 mb-2">Email verified</h1>
              <p className="text-gray-600 mb-6">
                {verified.canLogin
                  ? 'Your email is verified. You can now log in to the recycler portal.'
                  : 'Your email is verified. Our team will review your application and email you once it is approved, usually within 2 business days.'}
              </p>
              {verified.canLogin ? (
                <button
                  onClick={goToLogin}
                  className="w-full py-4 bg-gradient-to-r from-[#1b981b] to-[#157a15] hover:from-[#157a15] hover:to-[#0d8a0d] text-white font-semibold rounded-xl shadow-lg transition-all duration-200"
                >
                  Continue to login
                </button>
              ) : (
                <a href="/" className="text-[#1b981b] hover:text-[#157a15] font-medium">
                  Back to home
                </a>
              )}
            </div>
          ) : (
            <>
              <button
                onClick={() => navigate(fromLogin ? '/recycler/login' : '/become-a-seller')}
                className="mb-6 flex items-center space-x-2 text-gray-600 hover:text-[#1b981b] transition-colors duration-200"
              >
                <ArrowLeft className="w-5 h-5" />
                <span className="text-sm font-medium">Back</span>
              </button>

              <div className="text-center mb-8">
                <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-[#1b981b] to-[#157a15] rounded-2xl shadow-lg mb-4">
                  <MailCheck className="w-8 h-8 text-white" />
                </div>
                <h1 className="text-3xl font-bold text-gray-800 mb-2">Verify your email</h1>
                <p className="text-gray-600">
                  {fromLogin ? 'Before you can log in, enter' : 'Enter'} the 6-digit code we sent to
                  <br />
                  <span className="font-semibold text-gray-800 break-all">{email}</span>
                </p>
              </div>

              <div className="mb-6">
                <div className="flex justify-center space-x-2 sm:space-x-3 mb-4" onPaste={handlePaste}>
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
                      className="w-11 h-14 md:w-14 md:h-16 text-center text-2xl font-bold bg-gray-50 border-2 border-gray-200 rounded-xl text-gray-800 focus:outline-none focus:ring-2 focus:ring-[#1b981b] focus:border-[#1b981b] transition-all duration-200 disabled:opacity-50"
                    />
                  ))}
                </div>
                {error && <p className="text-sm text-red-500 text-center">{error}</p>}
                {notice && !error && <p className="text-sm text-[#1b981b] text-center">{notice}</p>}
              </div>

              {isLoading && (
                <div className="flex items-center justify-center space-x-2 mb-6">
                  <div className="w-5 h-5 border-2 border-[#1b981b] border-t-transparent rounded-full animate-spin"></div>
                  <span className="text-gray-600">Verifying...</span>
                </div>
              )}

              <div className="text-center">
                {resendTimer > 0 ? (
                  <p className="text-sm text-gray-600">
                    Resend code in <span className="font-semibold text-gray-800">{resendTimer}s</span>
                  </p>
                ) : (
                  <button
                    onClick={handleResend}
                    className="inline-flex items-center space-x-2 text-[#1b981b] hover:text-[#157a15] transition-colors duration-200 font-medium"
                  >
                    <RefreshCw className="w-4 h-4" />
                    <span>Resend code</span>
                  </button>
                )}
              </div>

              <div className="mt-8 text-center">
                <p className="text-xs text-gray-500">
                  The code expires after 10 minutes. Didn't receive it? Check your spam folder.
                </p>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default RecyclerVerifyEmail;
