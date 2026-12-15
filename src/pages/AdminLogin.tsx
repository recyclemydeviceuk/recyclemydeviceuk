import React, { useState } from 'react';
import AuthShell from '../components/AuthShell';
import { useNavigate } from 'react-router-dom';
import { Mail, ArrowRight } from 'lucide-react';
import { adminAPI } from '../services/api';

const AdminLogin: React.FC = () => {
  const [email, setEmail] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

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
      // Call backend API to send OTP using adminAPI service
      console.log('Sending OTP to:', email.trim());
      const response: any = await adminAPI.auth.login(email.trim());
      console.log('Send OTP response:', response);

      // Handle different response structures
      const success = response.success || response.data?.success !== false; // Assume success if no explicit failure
      
      if (!success) {
        throw new Error(response.message || response.data?.message || 'Failed to send OTP');
      }

      // Success - navigate to OTP verification page
      navigate('/panel/verify-otp', { state: { email: email.trim() } });
    } catch (err: any) {
      console.error('Send OTP error:', err);
      setError(err.message || 'Failed to send OTP. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <AuthShell variant="admin">
        <div className="rounded-4xl border border-white/[0.08] bg-night-900/80 p-7 shadow-lift backdrop-blur-xl sm:p-9">
          {/* Header */}
          <div className="text-center mb-8">
            <span className="eyebrow mb-5">Admin console</span>
            <h1 className="font-display text-3xl font-bold text-white">Sign in</h1>
            <p className="mt-2 text-night-400">We&apos;ll email a one-time code to your admin address.</p>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-night-200 mb-2">
                Email Address
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <Mail className="h-5 w-5 text-night-500" />
                </div>
                <input
                  type="email"
                  id="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="block w-full pl-12 pr-4 py-4 bg-white/[0.03] border border-white/[0.08] rounded-xl text-night-50 placeholder-night-500 focus:outline-none focus:ring-2 focus:ring-brand/40 focus:border-brand/60 transition-all duration-200"
                  placeholder="admin@example.com"
                  disabled={isLoading}
                />
              </div>
              {error && (
                <p className="mt-2 text-sm text-red-400">{error}</p>
              )}
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full bg-brand hover:bg-brand-200 text-night-950 py-4 px-6 rounded-xl font-semibold shadow-lg hover:shadow-xl transform hover:scale-[1.02] transition-all duration-200 flex items-center justify-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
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

          {/* Footer */}
          <div className="mt-8 text-center">
            <p className="text-sm text-night-400">
              An OTP will be sent to your email address
            </p>
          </div>
        </div>
    </AuthShell>
  );
};

export default AdminLogin;
