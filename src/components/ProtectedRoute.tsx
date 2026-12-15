import React, { useEffect, useState } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { adminAPI } from '../services/api';

interface ProtectedRouteProps {
  children: React.ReactNode;
}

const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ children }) => {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const location = useLocation();

  useEffect(() => {
    checkAuthentication();
  }, []);

  const checkAuthentication = async () => {
    try {
      // Check if session tokens exist in sessionStorage
      const adminToken = sessionStorage.getItem('adminToken');
      const sessionToken = sessionStorage.getItem('sessionToken');
      const adminAuth = sessionStorage.getItem('adminAuth');

      if (!adminToken || !sessionToken || adminAuth !== 'true') {
        setIsAuthenticated(false);
        setIsLoading(false);
        return;
      }

      // Validate session with backend
      try {
        console.log('Validating admin session with backend...');
        const profileResponse = await adminAPI.auth.getProfile();
        console.log('Profile validation response:', profileResponse);
        setIsAuthenticated(true);
      } catch (error: any) {
        console.error('Session validation failed:', error);
        // Session invalid or expired - clear sessionStorage
        sessionStorage.removeItem('adminToken');
        sessionStorage.removeItem('sessionToken');
        sessionStorage.removeItem('adminEmail');
        sessionStorage.removeItem('adminAuth');
        
        setIsAuthenticated(false);
      }
    } catch (error) {
      console.error('Auth check error:', error);
      setIsAuthenticated(false);
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-white/[0.03] flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-brand border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-night-300">Verifying session...</p>
        </div>
      </div>
    );
  }

  if (isAuthenticated === false) {
    return <Navigate to="/panel/login" state={{ from: location }} replace />;
  }

  return <>{children}</>;
};

export default ProtectedRoute;
