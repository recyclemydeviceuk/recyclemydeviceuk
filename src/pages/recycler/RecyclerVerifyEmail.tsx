import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation, useSearchParams } from 'react-router-dom';
import { ArrowLeft, CheckCircle, RefreshCw } from 'lucide-react';
import { API_BASE_URL } from '../../services/config';
import CodeInput from '../../components/CodeInput';
import Logo from '../../components/Logo';

const RESEND_SECONDS = 60;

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

  // Changing this clears the code boxes
  const [attempt, setAttempt] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(
    emailSent ? '' : 'We could not send your verification code. Please request a new one.'
  );
  const [notice, setNotice] = useState('');
  const [resendTimer, setResendTimer] = useState(emailSent ? RESEND_SECONDS : 0);
  const [verified, setVerified] = useState<VerifiedState | null>(null);

  useEffect(() => {
    if (!email) navigate('/recycler/login', { replace: true });
  }, [email, navigate]);

  useEffect(() => {
    if (resendTimer <= 0) return;
    const timer = setTimeout(() => setResendTimer((t) => t - 1), 1000);
    return () => clearTimeout(timer);
  }, [resendTimer]);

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
      setAttempt((count) => count + 1);
    } finally {
      setIsLoading(false);
    }
  };

  const handleResend = async () => {
    if (resendTimer > 0) return;

    setResendTimer(RESEND_SECONDS);
    setAttempt((count) => count + 1);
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
              <div className="inline-flex items-center justify-center w-16 h-16 bg-brand-100 rounded-full mb-4">
                <CheckCircle className="w-9 h-9 text-brand-700" />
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
                  className="w-full py-4 bg-brand hover:bg-brand-600 text-white font-semibold rounded-xl shadow-lg transition-all duration-200"
                >
                  Continue to login
                </button>
              ) : (
                <a href="/" className="text-brand-700 hover:text-brand-800 font-medium">
                  Back to home
                </a>
              )}
            </div>
          ) : (
            <>
              <button
                onClick={() => navigate(fromLogin ? '/recycler/login' : '/become-a-seller')}
                className="mb-6 flex items-center space-x-2 text-gray-600 hover:text-brand-700 transition-colors duration-200"
              >
                <ArrowLeft className="w-5 h-5" />
                <span className="text-sm font-medium">Back</span>
              </button>

              <div className="text-center mb-8">
                <Logo className="h-20 w-auto mx-auto mb-5" />
                <h1 className="text-3xl font-bold text-gray-800 mb-2">Verify your email</h1>
                <p className="text-gray-600">
                  {fromLogin ? 'Before you can log in, enter' : 'Enter'} the 6-digit code we sent to
                  <br />
                  <span className="font-semibold text-gray-800 break-all">{email}</span>
                </p>
              </div>

              <div className="mb-6">
                <div className="mb-4">
                  <CodeInput key={attempt} onComplete={handleVerify} onEdit={() => setError('')} disabled={isLoading} />
                </div>
                {error && <p className="text-sm text-red-500 text-center">{error}</p>}
                {notice && !error && <p className="text-sm text-brand-700 text-center">{notice}</p>}
              </div>

              {isLoading && (
                <div className="flex items-center justify-center space-x-2 mb-6">
                  <div className="w-5 h-5 border-2 border-brand border-t-transparent rounded-full animate-spin"></div>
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
                    className="inline-flex items-center space-x-2 text-brand-700 hover:text-brand-800 transition-colors duration-200 font-medium"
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
