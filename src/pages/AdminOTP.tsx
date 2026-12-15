import React, { useState, useRef, useEffect } from 'react';
import AuthShell from '../components/AuthShell';
import { useNavigate, useLocation } from 'react-router-dom';
import { ArrowLeft, RefreshCw } from 'lucide-react';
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
    <AuthShell variant="admin">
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
            <span className="eyebrow mb-5">Admin console</span>
            <h1 className="text-3xl font-bold text-night-50 mb-2">Verify OTP</h1>
            <p className="text-night-300">
              Enter the code sent to
              <br />
              <span className="font-semibold text-night-50">{email}</span>
            </p>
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

export default AdminOTP;
