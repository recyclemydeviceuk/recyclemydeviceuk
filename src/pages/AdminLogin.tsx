import React, { useState } from 'react';
import AuthShell from '../components/AuthShell';
import { useNavigate } from 'react-router-dom';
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
    <AuthShell title="Admin sign in" text="We'll email you a one-time code.">
      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <label htmlFor="email" className="field-label">Email</label>
          <input
            type="email"
            id="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="field"
            placeholder="admin@example.com"
            autoComplete="email"
            disabled={isLoading}
          />
          {error && <p role="alert" className="mt-2 text-sm text-red-400">{error}</p>}
        </div>
        <button type="submit" disabled={isLoading} className="btn-accent w-full">
          {isLoading ? 'Sending code…' : 'Send code'}
        </button>
      </form>
    </AuthShell>
  );
};

export default AdminLogin;
