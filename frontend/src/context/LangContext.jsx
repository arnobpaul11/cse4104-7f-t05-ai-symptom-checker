import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { useAuth } from './AuthContext.jsx';

// "Content language" (bn | en): used for the disclaimer text from GET /content and as the chat language.
// Interface labels are English in Week 07 (documented limitation). Profile > preferred language is saved on the server.
const LangCtx = createContext(null);
export const useLang = () => useContext(LangCtx);
const KEY = 'asc_lang';

export function LangProvider({ children }) {
  const { user } = useAuth();
  const [chosen, setChosen] = useState(() => { try { return localStorage.getItem(KEY); } catch { return null; } });
  const lang = chosen || user?.preferred_language || 'en';
  const setLang = useCallback((l) => { setChosen(l); try { localStorage.setItem(KEY, l); } catch { /* ignore */ } }, []);
  const value = useMemo(() => ({ lang, setLang }), [lang, setLang]);
  return <LangCtx.Provider value={value}>{children}</LangCtx.Provider>;
}
