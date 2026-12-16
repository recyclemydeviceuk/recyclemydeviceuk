import React, { useState, useRef, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { ArrowLeft, ChevronRight, RefreshCw, Store } from 'lucide-react';
import { recyclerAuthService } from '../../services/recyclerAuth';
import { API_BASE_URL } from '../../services/config';
import Logo from '../../components/Logo';

type Account = { id: string; companyName: string; logo?: string };

const RecyclerOTP: React.FC = () => {
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [resendTimer, setResendTimer] = useState(30);
  const [canResend, setCanResend] = useState(false);
  // Filled when the email owns more than one account
  const [accounts, setAccounts] = useState<Account[]>([]);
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

  const handleVerify = async (otpCode: string, recyclerId?: string) => {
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
          otp: otpCode,
          recyclerId,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Invalid OTP');
      }

      // Code is right, but this email owns several accounts
      if (data.data.chooseAccount) {
        setAccounts(data.data.accounts);
        return;
      }

      // Success - store auth data using service
      recyclerAuthService.storeAuthData(data.data);
      
      // Add small delay to ensure localStorage is fully updated
      await new Promise(resolve => setTimeout(resolve, 100));
      
      console.log('Auth stored successfully, navigating to dashboard');
      navigate('/recycler/dashboard');
    } catch (err: any) {
      setError(err.message || 'Invalid OTP. Please try again.');
      setAccounts([]);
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
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="bg-white rounded-3xl shadow-xl border border-gray-200 p-8">
          {/* Back button */}
          <button
            onClick={handleBack}
            className="mb-6 flex items-center space-x-2 text-gray-600 hover:text-brand-700 transition-colors duration-200"
          >
            <ArrowLeft className="w-5 h-5" />
            <span className="text-sm font-medium">Back</span>
          </button>

          {/* Header */}
          <div className="text-center mb-8">
            <Logo className="h-20 w-auto mx-auto mb-5" />
            <h1 className="text-3xl font-bold text-gray-800 mb-2">
              {accounts.length > 0 ? 'Choose an account' : 'Verify OTP'}
            </h1>
            <p className="text-gray-600">
              {accounts.length > 0 ? 'These accounts use' : 'Enter the code sent to'}
              <br />
              <span className="font-semibold text-gray-800">{email}</span>
            </p>
            {(recyclerName || companyName) && (
              <p className="text-sm text-gray-500 mt-2">
                Welcome back, <span className="font-semibold">{recyclerName || companyName}</span>
              </p>
            )}
          </div>

          {accounts.length > 0 ? (
            <ul className="space-y-3">
              {accounts.map((account) => (
                <li key={account.id}>
                  <button
                    onClick={() => handleVerify(otp.join(''), account.id)}
                    disabled={isLoading}
                    className="flex w-full items-center gap-4 rounded-2xl border border-gray-200 bg-white p-4 text-left transition-colors hover:border-brand hover:bg-brand-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand disabled:opacity-50"
                  >
                    <span className="flex h-12 w-12 flex-shrink-0 items-center justify-center overflow-hidden rounded-xl border border-gray-200 bg-white">
                      {account.logo ? (
                        <img src={account.logo} alt="" className="h-9 w-9 object-contain" />
                      ) : (
                        <Store className="h-5 w-5 text-gray-400" />
                      )}
                    </span>
                    <span className="flex-1 font-semibold text-gray-800">{account.companyName}</span>
                    <ChevronRight className="h-5 w-5 text-gray-400" />
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <>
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
                    className="w-12 h-14 md:w-14 md:h-16 text-center text-2xl font-bold bg-gray-50 border-2 border-gray-200 rounded-xl text-gray-800 focus:outline-none focus:ring-2 focus:ring-brand focus:border-brand transition-all duration-200 disabled:opacity-50"
                  />
                ))}
              </div>
              {error && (
                <p className="text-sm text-red-500 text-center">{error}</p>
              )}
            </div>

            {/* Loading state */}
            {isLoading && (
              <div className="flex items-center justify-center space-x-2 mb-6">
                <div className="w-5 h-5 border-2 border-brand border-t-transparent rounded-full animate-spin"></div>
                <span className="text-gray-600">Verifying...</span>
              </div>
            )}

            {/* Resend OTP */}
            <div className="text-center">
              {canResend ? (
                <button
                  onClick={handleResend}
                  className="inline-flex items-center space-x-2 text-brand-700 hover:text-brand-800 transition-colors duration-200 font-medium"
                >
                  <RefreshCw className="w-4 h-4" />
                  <span>Resend OTP</span>
                </button>
              ) : (
                <p className="text-sm text-gray-600">
                  Resend OTP in <span className="font-semibold text-gray-800">{resendTimer}s</span>
                </p>
              )}
            </div>

            {/* Info */}
            <div className="mt-8 text-center">
              <p className="text-xs text-gray-500">
                Didn't receive the code? Check your spam folder
              </p>
            </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default RecyclerOTP;
