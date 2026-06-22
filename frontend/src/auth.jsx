// ============================================================
//  Contexte d'authentification (état utilisateur global).
// ============================================================
import { createContext, useContext, useEffect, useState } from 'react';
import { api } from './api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Au chargement : si un jeton existe, on récupère le profil.
  useEffect(() => {
    const token = localStorage.getItem('ea_token');
    if (!token) {
      setLoading(false);
      return;
    }
    api.me()
      .then((u) => setUser(u))
      .catch(() => localStorage.removeItem('ea_token'))
      .finally(() => setLoading(false));
  }, []);

  function persist(res) {
    localStorage.setItem('ea_token', res.token);
    setUser(res.user);
    return res.user;
  }

  const login = async (email, mot_de_passe) =>
    persist(await api.login({ email, mot_de_passe }));

  const register = async (payload) =>
    persist(await api.register(payload));

  const logout = () => {
    localStorage.removeItem('ea_token');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, setUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
