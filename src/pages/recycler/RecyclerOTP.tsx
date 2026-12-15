import React, { useState, useRef, useEffect } from 'react';
import AuthShell from '../../components/AuthShell';
import { useNavigate, useLocation } from 'react-router-dom';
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
    <AuthShell title="Enter your code" text={<>Sent to <span className="text-night-50">{email}</span></>}>
      <div className="grid grid-cols-6 gap-2" onPaste={handlePaste}>
        {otp.map((digit, index) => (
          <input
            key={index}
            ref={(el) => (inputRefs.current[index] = el)}
            type="text"
            inputMode="numeric"
            autoComplete={index === 0 ? 'one-time-code' : 'off'}
            aria-label={`Digit ${index + 1}`}
            maxLength={1}
            value={digit}
            onChange={(e) => handleChange(index, e.target.value)}
            onKeyDown={(e) => handleKeyDown(index, e)}
            disabled={isLoading}
            className="h-14 w-full min-w-0 rounded-xl border border-white/15 bg-night-900 text-center text-xl font-bold text-night-50 transition-colors focus:border-brand/70 focus:outline-none focus:ring-4 focus:ring-brand/10 disabled:opacity-50"
          />
        ))}
      </div>
      <p role="status" className={`mt-3 min-h-5 text-sm ${error ? 'text-red-400' : 'text-night-400'}`}>
        {error || (isLoading ? 'Checking…' : '')}
      </p>

      <div className="mt-5 flex items-center justify-between text-sm">
        <button type="button" onClick={handleBack} className="text-night-300 hover:text-white">
          Back
        </button>
        <button
          type="button"
          onClick={handleResend}
          disabled={!canResend}
          className="text-brand hover:text-brand-200 disabled:text-night-500"
        >
          {canResend ? 'Resend code' : `Resend in ${resendTimer}s`}
        </button>
      </div>
    </AuthShell>
  );
};

export default RecyclerOTP;
