import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import * as authApi from '../api/auth.js';
import { setUnauthorizedHandler } from '../api/client.js';
import { clearSession, loadSession, saveSession, updateStoredUser } from '../utils/tokenStorage.js';

const AuthCtx = createContext(null);
export const useAuth = () => useContext(AuthCtx);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => loadSession()?.user || null);
  const [notice, setNotice] = useState('');   // e.g. "Your session expired" shown on the login page

  const signOutLocal = useCallback((msg = '') => { clearSession(); setUser(null); setNotice(msg); }, []);

  // Axios calls this on any 401 (expired/invalid JWT) or 403 ACCOUNT_DEACTIVATED from a protected endpoint.
  useEffect(() => {
    setUnauthorizedHandler((err) => signOutLocal(err.code === 'ACCOUNT_DEACTIVATED' ? 'This account has been deactivated.' : 'Your session has expired. Please log in again.'));
    return () => setUnauthorizedHandler(null);
  }, [signOutLocal]);

  // Token expiry timer: log out when the stored expiry time passes.
  useEffect(() => {
    if (!user) return undefined;
    const s = loadSession();
    if (!s) { signOutLocal('Your session has expired. Please log in again.'); return undefined; }
    const t = setTimeout(() => signOutLocal('Your session has expired. Please log in again.'), Math.min(s.expiresAt - Date.now(), 2 ** 31 - 1));
    return () => clearTimeout(t);
  }, [user, signOutLocal]);

  const signIn = useCallback(async (creds) => {
    const data = await authApi.login(creds);           // {token, expires_in, user}
    saveSession(data); setUser(data.user); setNotice('');
    return data.user;
  }, []);

  const signOut = useCallback(async () => {
    try { await authApi.logout(); } catch { /* stateless logout: always clear locally */ }
    signOutLocal('');
  }, [signOutLocal]);

  const patchUser = useCallback((patch) => { updateStoredUser(patch); setUser((u) => (u ? { ...u, ...patch } : u)); }, []);

  const value = useMemo(() => ({ user, isAuthenticated: !!user, isAdmin: user?.role === 'ADMIN', notice, clearNotice: () => setNotice(''), signIn, signOut, patchUser }), [user, notice, signIn, signOut, patchUser]);
  return <AuthCtx.Provider value={value}>{children}</AuthCtx.Provider>;
}
