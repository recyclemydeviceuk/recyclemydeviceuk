import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { ArrowRight, Mail } from 'lucide-react';
import { API_BASE_URL } from '../../services/config';
import Logo from '../../components/Logo';

const RecyclerLogin: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  // Prefilled when arriving from email verification
  const [email, setEmail] = useState<string>(location.state?.email || '');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!email) {
      setError('Please enter your email');
      return;
    }

    if (!email.includes('@')) {
      setError('Please enter a valid email');
      return;
    }

    setIsLoading(true);

    try {
      const response = await fetch(`${API_BASE_URL}/auth/recycler/send-otp`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email: email.trim() }),
      });

      const data = await response.json();

      // Sellers must verify their email (6-digit code sent at signup) before logging in.
      // The backend has just emailed them a fresh verification code.
      if (response.status === 403 && data.code === 'EMAIL_NOT_VERIFIED') {
        navigate('/recycler/verify-email', {
          state: {
            email: email.trim(),
            verificationEmailSent: data.data?.verificationEmailSent,
            fromLogin: true,
          },
        });
        return;
      }

      if (!response.ok) {
        throw new Error(data.message || 'Failed to send OTP');
      }

      // Success - navigate to OTP verification page
      navigate('/recycler/verify-otp', { 
        state: { 
          email: email.trim(),
          recyclerName: data.data?.recyclerName,
          companyName: data.data?.companyName,
        } 
      });
    } catch (err: any) {
      setError(err.message || 'Failed to send OTP. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Logo Section */}
        <div className="text-center mb-8">
          <Logo className="h-20 w-auto mx-auto mb-5" />
          <h1 className="text-3xl font-bold text-gray-800 mb-2">Recycler Portal</h1>
          <p className="text-gray-600">Sign in to manage your partnership</p>
        </div>

        {/* Login Card */}
        <div className="bg-white rounded-3xl shadow-xl border border-gray-200 p-8">
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Email Input */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Email Address
              </label>
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="your@email.com"
                  className="w-full pl-12 pr-4 py-3.5 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand/50 focus:border-brand transition-all"
                  disabled={isLoading}
                  required
                />
              </div>
            </div>

            {/* Error Message */}
            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl text-sm">
                {error}
              </div>
            )}

            {/* Send OTP Button */}
            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-4 bg-brand hover:bg-brand-600 text-white font-semibold rounded-xl shadow-lg hover:shadow-xl transition-all duration-200 flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isLoading ? (
                <>
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  <span>Sending OTP...</span>
                </>
              ) : (
                <>
                  <span>Send OTP</span>
                  <ArrowRight className="w-5 h-5" />
                </>
              )}
            </button>
          </form>

          {/* Footer Links */}
          <div className="mt-6 text-center space-y-2">
            <p className="text-xs text-gray-500">
              An OTP will be sent to your registered email
            </p>
            <p className="text-sm text-gray-500">
              New partner?{' '}
              <a href="/become-a-seller" className="text-brand-700 hover:text-brand-800 font-medium transition-colors">
                Apply to join
              </a>
            </p>
          </div>
        </div>

        {/* Back to Home */}
        <div className="mt-6 text-center">
          <a href="/" className="text-sm text-gray-600 hover:text-gray-800 transition-colors">
            ← Back to Home
          </a>
        </div>
      </div>
    </div>
  );
};

export default RecyclerLogin;
