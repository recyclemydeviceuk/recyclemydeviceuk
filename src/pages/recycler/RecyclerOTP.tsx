import React, { useState, useRef, useEffect } from 'react';
import AuthShell from '../../components/AuthShell';
import { useNavigate, useLocation } from 'react-router-dom';
import { ArrowLeft, RefreshCw, Recycle } from 'lucide-react';
import { recyclerAuthService } from '../../services/recyclerAuth';
import { API_BASE_URL } from '../../services/config';

const RecyclerOTP: React.FC = () => {
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [resendTimer, setResendTimer] = useState(30);
  const [canResend, setCanResend] = useState(false);
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);
  const navigate = useNavigate();
  const location = useLocation();
  const email = location.state?.email || '';
  const recyclerName = location.state?.recyclerName || '';
  const companyName = location.state?.companyName || '';

  useEffect(() => {
    if (!email) {
      navigate('/recycler/login');
    }
  }, [email, navigate]);

  useEffect(() => {
    if (resendTimer > 0) {
      const timer = setTimeout(() => setResendTimer(resendTimer - 1), 1000);
      return () => clearTimeout(timer);
    } else {
      setCanResend(true);
    }
  }, [resendTimer]);

  useEffect(() => {
    inputRefs.current[0]?.focus();
  }, []);

  const handleChange = (index: number, value: string) => {
    if (value.length > 1) {
      value = value[0];
    }

    if (!/^\d*$/.test(value)) {
      return;
    }

    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);
    setError('');

    if (value && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }

    if (newOtp.every(digit => digit !== '') && newOtp.length === 6) {
      handleVerify(newOtp.join(''));
    }
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !otp[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handlePaste = (e: React.ClipboardEvent) => {
    e.preventDefault();
    const pastedData = e.clipboardData.getData('text').slice(0, 6);
    
    if (!/^\d+$/.test(pastedData)) {
      return;
    }

    const newOtp = pastedData.split('');
    while (newOtp.length < 6) {
      newOtp.push('');
    }
    setOtp(newOtp);

    if (pastedData.length === 6) {
      handleVerify(pastedData);
    }
  };

  const handleVerify = async (otpCode: string) => {
    setIsLoading(true);
    setError('');

    try {
      const response = await fetch(`${API_BASE_URL}/auth/recycler/verify-otp`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ 
          email: email.trim(), 
          otp: otpCode 
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Invalid OTP');
      }

      // Success - store auth data using service
      recyclerAuthService.storeAuthData(data.data);
      
      // Add small delay to ensure localStorage is fully updated
      await new Promise(resolve => setTimeout(resolve, 100));
      
      console.log('Auth stored successfully, navigating to dashboard');
      navigate('/recycler/dashboard');
    } catch (err: any) {
      setError(err.message || 'Invalid OTP. Please try again.');
      setOtp(['', '', '', '', '', '']);
      inputRefs.current[0]?.focus();
    } finally {
      setIsLoading(false);
    }
  };

  const handleResend = async () => {
    if (!canResend) return;
    
    setCanResend(false);
    setResendTimer(30);
    setOtp(['', '', '', '', '', '']);
    setError('');
    
    try {
      const response = await fetch(`${API_BASE_URL}/auth/recycler/send-otp`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email: email.trim() }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Failed to resend OTP');
      }

      inputRefs.current[0]?.focus();
    } catch (err: any) {
      setError(err.message || 'Failed to resend OTP. Please try again.');
      setCanResend(true);
      setResendTimer(0);
    }
  };

  const handleBack = () => {
    navigate('/recycler/login');
  };

  return (
    <AuthShell variant="recycler">
        <div className="rounded-4xl border border-white/[0.08] bg-night-900/80 p-7 shadow-lift backdrop-blur-xl sm:p-9">
          {/* Back button */}
          <button
            onClick={handleBack}
            className="mb-6 flex items-center space-x-2 text-night-300 hover:text-brand transition-colors duration-200"
          >
            <ArrowLeft className="w-5 h-5" />
            <span className="text-sm font-medium">Back</span>
          </button>

          {/* Header */}
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-brand shadow-[0_0_40px_rgba(197,237,136,0.35)] mb-4">
              <Recycle className="w-8 h-8 text-night-950" />
            </div>
            <h1 className="text-3xl font-bold text-night-50 mb-2">Verify OTP</h1>
            <p className="text-night-300">
              Enter the code sent to
              <br />
              <span className="font-semibold text-night-50">{email}</span>
            </p>
            {(recyclerName || companyName) && (
              <p className="text-sm text-night-400 mt-2">
                Welcome back, <span className="font-semibold">{recyclerName || companyName}</span>
              </p>
            )}
          </div>

          {/* OTP Input */}
          <div className="mb-6">
            <div className="flex justify-center space-x-3 mb-4" onPaste={handlePaste}>
              {otp.map((digit, index) => (
                <input
                  key={index}
                  ref={(el) => (inputRefs.current[index] = el)}
                  type="text"
                  maxLength={1}
                  value={digit}
                  onChange={(e) => handleChange(index, e.target.value)}
                  onKeyDown={(e) => handleKeyDown(index, e)}
                  disabled={isLoading}
                  className="w-12 h-14 md:w-14 md:h-16 text-center text-2xl font-bold bg-white/[0.03] border border-white/[0.08] rounded-xl text-night-50 focus:outline-none focus:ring-2 focus:ring-brand/40 focus:border-brand/60 transition-all duration-200 disabled:opacity-50"
                />
              ))}
            </div>
            {error && (
              <p className="text-sm text-red-400 text-center">{error}</p>
            )}
          </div>

          {/* Loading state */}
          {isLoading && (
            <div className="flex items-center justify-center space-x-2 mb-6">
              <div className="w-5 h-5 border-2 border-brand border-t-transparent rounded-full animate-spin"></div>
              <span className="text-night-300">Verifying...</span>
            </div>
          )}

          {/* Resend OTP */}
          <div className="text-center">
            {canResend ? (
              <button
                onClick={handleResend}
                className="inline-flex items-center space-x-2 text-brand hover:text-brand transition-colors duration-200 font-medium"
              >
                <RefreshCw className="w-4 h-4" />
                <span>Resend OTP</span>
              </button>
            ) : (
              <p className="text-sm text-night-300">
                Resend OTP in <span className="font-semibold text-night-50">{resendTimer}s</span>
              </p>
            )}
          </div>

          {/* Info */}
          <div className="mt-8 text-center">
            <p className="text-xs text-night-400">
              Didn't receive the code? Check your spam folder
            </p>
          </div>
        </div>
    </AuthShell>
  );
};

export default RecyclerOTP;
