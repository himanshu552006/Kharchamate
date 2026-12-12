import { createContext, useContext, useEffect, useState } from 'react';
import { api } from '../api/client.js';

const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.me().then((d) => setUser(d.user)).catch(() => setUser(null)).finally(() => setLoading(false));
    const onExpired = () => setUser(null);
    window.addEventListener('km:unauthorized', onExpired);
    return () => window.removeEventListener('km:unauthorized', onExpired);
  }, []);

  const value = {
    user,
    loading,
    login: async (form) => setUser((await api.login(form)).user),
    register: async (form) => setUser((await api.register(form)).user),
    logout: async () => {
      await api.logout().catch(() => {});
      setUser(null);
    },
    updateProfile: async (form) => setUser((await api.updateProfile(form)).user),
  };
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
