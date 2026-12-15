import React, { useState, useRef, useEffect } from 'react';
import AuthShell from '../components/AuthShell';
import { useNavigate, useLocation } from 'react-router-dom';
import { adminAPI } from '../services/api';

const AdminOTP: React.FC = () => {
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
      navigate('/panel/login');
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
      // Call backend API to verify OTP using adminAPI service
      console.log('Verifying OTP for email:', email);
      const response: any = await adminAPI.auth.verifyOTP(email.trim(), otpCode);
      console.log('OTP verification response:', response);

      // Handle different response structures
      const responseData = response.data || response;
      
      if (!response.success && !responseData.token) {
        throw new Error(response.message || 'Invalid OTP');
      }

      // Extract token data - handle both nested and flat structures
      const token = responseData.token || response.token;
      const sessionToken = responseData.sessionToken || response.sessionToken;
      const adminData = responseData.admin || response.admin;

      console.log('Extracted token data:', { 
        hasToken: !!token, 
        hasSessionToken: !!sessionToken, 
        hasAdmin: !!adminData 
      });

      if (!token || !sessionToken) {
        throw new Error('Invalid response from server - missing tokens');
      }

      // Success - store session data in sessionStorage (not localStorage for security)
      sessionStorage.setItem('adminToken', token);
      sessionStorage.setItem('sessionToken', sessionToken);
      sessionStorage.setItem('adminEmail', adminData?.email || email);
      sessionStorage.setItem('adminAuth', 'true');
      
      console.log('Session data stored successfully');
      
      navigate('/panel');
    } catch (err: any) {
      console.error('OTP verification error:', err);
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
      // Call backend API to resend OTP using adminAPI service
      console.log('Resending OTP for email:', email);
      const response: any = await adminAPI.auth.resendOTP(email.trim());
      console.log('Resend OTP response:', response);

      // Handle different response structures
      const success = response.success || response.data?.success;
      
      if (!success) {
        throw new Error(response.message || response.data?.message || 'Failed to resend OTP');
      }

      // Success - focus first input
      inputRefs.current[0]?.focus();
    } catch (err: any) {
      console.error('Resend OTP error:', err);
      setError(err.message || 'Failed to resend OTP. Please try again.');
      setCanResend(true);
      setResendTimer(0);
    }
  };

  const handleBack = () => {
    navigate('/panel/login');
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

export default AdminOTP;
