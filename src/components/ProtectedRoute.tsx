import { Loader2 } from 'lucide-react';
import { ReactNode, useCallback, useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import { adminAPI } from '../services/api';
import { errorText } from '../utils/format';

/** Shows its pages once the server confirms the admin sign-in. Without one, it goes to the login page. */
export default function ProtectedRoute({ children }: { children: ReactNode }) {
  const signedIn = Boolean(sessionStorage.getItem('adminToken'));
  const [state, setState] = useState<'checking' | 'ok' | 'out'>(signedIn ? 'checking' : 'out');
  const [error, setError] = useState('');

  const check = useCallback(async () => {
    setError('');
    try {
      await adminAPI.auth.getProfile();
      setState('ok');
    } catch (failure) {
      // Only a refused sign-in ends it. When the server can't be reached the admin can simply try again.
      if ([401, 403].includes((failure as { status?: number }).status || 0)) setState('out');
      else setError(errorText(failure));
    }
  }, []);

  useEffect(() => {
    if (signedIn) check();
  }, [signedIn, check]);

  if (state === 'out') return <Navigate to="/panel/login" replace />;
  if (state === 'ok') return <>{children}</>;

  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-ink-50 px-6 text-center">
      {error ? (
        <>
          <p className="font-semibold text-ink-1000">{error}</p>
          <button type="button" onClick={check} className="panel-btn panel-btn-primary">
            Try again
          </button>
        </>
      ) : (
        <Loader2 aria-label="Checking your sign-in" className="h-9 w-9 animate-spin text-brand" />
      )}
    </div>
  );
}
