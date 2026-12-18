import { useCallback, useEffect, useState } from 'react';
import AuthPage from './components/AuthPage';
import Toast from './components/Toast';
import HomePage from './pages/HomePage';
import { authApi, setUnauthorizedHandler } from './services/taskApi';
import {
  clearStoredAuth,
  getStoredAuth,
  saveStoredAuth,
} from './utils/authUtils';

export default function App() {
  const [auth, setAuth] = useState(() => getStoredAuth());
  const [checkingSession, setCheckingSession] = useState(() =>
    Boolean(getStoredAuth()?.token)
  );
  const [toast, setToast] = useState(null);

  const showToast = useCallback((message, type = 'success') => {
    setToast({ id: Date.now(), message, type });
  }, []);

  useEffect(() => {
    if (!toast) return undefined;
    const timer = setTimeout(() => setToast(null), 3500);
    return () => clearTimeout(timer);
  }, [toast]);

  const handleLogout = useCallback(
    (message = 'Anda telah keluar dari akun.', type = 'success') => {
      clearStoredAuth();
      setAuth(null);
      if (message) {
        showToast(message, type);
      }
    },
    [showToast]
  );

  useEffect(() => {
    setUnauthorizedHandler(() => {
      handleLogout(
        'Sesi Anda telah berakhir. Silakan masuk kembali.',
        'error'
      );
    });
    return () => setUnauthorizedHandler(null);
  }, [handleLogout]);

  useEffect(() => {
    const existing = getStoredAuth();
    if (!existing?.token) {
      setCheckingSession(false);
      return;
    }

    let cancelled = false;
    authApi
      .getMe()
      .then((res) => {
        if (cancelled) return;
        const freshUser = res?.data?.user || existing.user;
        saveStoredAuth({ token: existing.token, user: freshUser });
        setAuth({ token: existing.token, user: freshUser });
      })
      .catch(() => {
        if (cancelled) return;
        clearStoredAuth();
        setAuth(null);
      })
      .finally(() => {
        if (!cancelled) {
          setCheckingSession(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const handleLogin = async (credentials) => {
    const res = await authApi.login(credentials);
    const session = { token: res.data.token, user: res.data.user };
    saveStoredAuth(session);
    setAuth(session);
    showToast(`Selamat datang kembali, ${res.data.user.name}!`);
  };

  const handleRegister = async (payload) => {
    const res = await authApi.register(payload);
    const session = { token: res.data.token, user: res.data.user };
    saveStoredAuth(session);
    setAuth(session);
    showToast(`Akun berhasil dibuat! Selamat datang, ${res.data.user.name}.`);
  };

  return (
    <>
      {checkingSession ? (
        <div className="flex min-h-screen items-center justify-center bg-slate-50">
          <div className="flex flex-col items-center gap-3 text-sm font-medium text-slate-500">
            <div className="h-8 w-8 animate-spin rounded-full border-4 border-indigo-200 border-t-indigo-600" />
            <span>Memeriksa sesi Anda...</span>
          </div>
        </div>
      ) : !auth?.token ? (
        <AuthPage onLogin={handleLogin} onRegister={handleRegister} />
      ) : (
        <HomePage
          user={auth.user}
          onLogout={() => handleLogout('Anda telah keluar dari akun.', 'success')}
          onShowToast={showToast}
        />
      )}

      <Toast key={toast?.id || 'empty'} toast={toast} onClose={() => setToast(null)} />
    </>
  );
}
