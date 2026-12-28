import { createContext, useContext, useEffect, useState } from 'react';
import { api, refreshSession, setToken } from './api.js';

const Ctx = createContext(null);
export const useAuth = () => useContext(Ctx);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [ready, setReady] = useState(false);
  useEffect(() => { refreshSession().then((s) => { setUser(s?.user ?? null); setReady(true); }); }, []);
  const start = async (path, body) => { const s = await api(path, { method: 'POST', body }); setToken(s.accessToken); setUser(s.user); return s.user; };
  const logout = async () => { await api('/auth/logout', { method: 'POST' }); setToken(null); setUser(null); };
  return <Ctx.Provider value={{ user, ready, login: (b) => start('/auth/login', b), signup: (b) => start('/auth/signup', b), logout }}>{children}</Ctx.Provider>;
}
