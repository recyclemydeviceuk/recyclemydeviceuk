import React, { useState } from 'react';
import AuthShell from '../../components/AuthShell';
import { useNavigate, useLocation } from 'react-router-dom';
import { ArrowRight, Mail, Recycle } from 'lucide-react';
import { API_BASE_URL } from '../../services/config';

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
    <AuthShell variant="recycler">
        {/* Logo Section */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-2xl bg-brand shadow-[0_0_40px_rgba(197,237,136,0.35)] mb-4">
            <Recycle className="w-10 h-10 text-night-950" />
          </div>
          <h1 className="text-3xl font-bold text-night-50 mb-2">Recycler Portal</h1>
          <p className="text-night-300">Sign in to manage your partnership</p>
        </div>

        {/* Login Card */}
        <div className="rounded-4xl border border-white/[0.08] bg-night-900/80 p-7 shadow-lift backdrop-blur-xl sm:p-9">
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Email Input */}
            <div>
              <label className="block text-sm font-semibold text-night-200 mb-2">
                Email Address
              </label>
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-night-500" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="your@email.com"
                  className="w-full pl-12 pr-4 py-3.5 bg-white/[0.03] border border-white/[0.08] rounded-xl focus:outline-none focus:ring-2 focus:ring-brand/40 focus:border-brand/60 transition-all"
                  disabled={isLoading}
                  required
                />
              </div>
            </div>

            {/* Error Message */}
            {error && (
              <div className="bg-red-500/10 border border-red-500/25 text-red-300 px-4 py-3 rounded-xl text-sm">
                {error}
              </div>
            )}

            {/* Send OTP Button */}
            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-4 bg-gradient-to-r from-brand to-brand-400 hover:from-brand-200 hover:to-brand text-night-950 font-semibold rounded-xl shadow-lg hover:shadow-xl transition-all duration-200 flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isLoading ? (
                <>
                  <div className="w-5 h-5 border-2 border-night-950 border-t-transparent rounded-full animate-spin"></div>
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
            <p className="text-xs text-night-400">
              An OTP will be sent to your registered email
            </p>
            <p className="text-sm text-night-400">
              New partner?{' '}
              <a href="/become-a-seller" className="text-brand hover:text-brand font-medium transition-colors">
                Apply to join
              </a>
            </p>
          </div>
        </div>

        {/* Back to Home */}
        <div className="mt-6 text-center">
          <a href="/" className="text-sm text-night-300 hover:text-night-50 transition-colors">
            ← Back to Home
          </a>
        </div>
    </AuthShell>
  );
};

export default RecyclerLogin;
