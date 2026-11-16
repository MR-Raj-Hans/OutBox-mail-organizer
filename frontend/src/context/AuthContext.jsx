import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { api } from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try { return JSON.parse(localStorage.getItem('outbox_user') ?? 'null'); } catch { return null; }
  });
  const [loading, setLoading] = useState(Boolean(localStorage.getItem('outbox_token')));

  useEffect(() => {
    const token = localStorage.getItem('outbox_token');
    if (!token) { setLoading(false); return; }
    api.get('/auth/me').then(({ data }) => {
      setUser(data.data.user);
      localStorage.setItem('outbox_user', JSON.stringify(data.data.user));
    }).catch(() => {
      localStorage.removeItem('outbox_token');
      localStorage.removeItem('outbox_user');
      setUser(null);
    }).finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    const expire = () => {
      localStorage.removeItem('outbox_token');
      localStorage.removeItem('outbox_user');
      setUser(null);
    };
    window.addEventListener('outbox:expired', expire);
    return () => window.removeEventListener('outbox:expired', expire);
  }, []);

  const acceptSession = (session) => {
    localStorage.setItem('outbox_token', session.token);
    localStorage.setItem('outbox_user', JSON.stringify(session.user));
    setUser(session.user);
  };
  const logout = () => {
    localStorage.removeItem('outbox_token');
    localStorage.removeItem('outbox_user');
    setUser(null);
  };
  const value = useMemo(() => ({ user, loading, acceptSession, logout }), [user, loading]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be inside AuthProvider');
  return context;
}
