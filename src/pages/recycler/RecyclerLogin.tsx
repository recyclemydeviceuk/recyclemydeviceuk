import React, { useState } from 'react';
import AuthShell from '../../components/AuthShell';
import { useNavigate, useLocation } from 'react-router-dom';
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
    <AuthShell title="Recycler sign in" text="We'll email you a one-time code.">
      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <label htmlFor="email" className="field-label">Email</label>
          <input
            type="email"
            id="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="field"
            placeholder="you@company.co.uk"
            autoComplete="email"
            disabled={isLoading}
          />
          {error && <p role="alert" className="mt-2 text-sm text-red-400">{error}</p>}
        </div>
        <button type="submit" disabled={isLoading} className="btn-accent w-full">
          {isLoading ? 'Sending code…' : 'Send code'}
        </button>
      </form>

      <p className="mt-8 text-sm text-night-400">
        New here?{' '}
        <a href="/become-a-seller" className="text-brand hover:text-brand-200">Become a seller</a>
      </p>
    </AuthShell>
  );
};

export default RecyclerLogin;
