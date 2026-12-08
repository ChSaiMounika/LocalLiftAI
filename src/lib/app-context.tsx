import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { supabase } from './supabase';
import type { Profile } from './types';
import { translate, type UiLanguage } from './i18n';

interface AppState {
  profile: Profile | null;
  loading: boolean;
  uiLang: UiLanguage;
  setUiLang: (l: UiLanguage) => void;
  t: (key: string) => string;
  refreshProfile: () => Promise<void>;
  signOut: () => Promise<void>;
}

const AppContext = createContext<AppState | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const [uiLang, setUiLangState] = useState<UiLanguage>(
    () => (localStorage.getItem('ll-lang') as UiLanguage) || 'en'
  );

  const setUiLang = useCallback((l: UiLanguage) => {
    setUiLangState(l);
    localStorage.setItem('ll-lang', l);
  }, []);

  const loadProfile = useCallback(async (userId: string) => {
    const { data } = await supabase
      .from('profiles')
      .select('*')
      .eq('user_id', userId)
      .maybeSingle();
    setProfile((data as Profile) ?? null);
    if (data) {
      const pref = (data as Profile).preferred_language;
      if (pref === 'te' || pref === 'hi' || pref === 'en') {
        setUiLangState((cur) => {
          if (cur !== (localStorage.getItem('ll-lang') || '')) return cur;
          return pref as UiLanguage;
        });
      }
    }
  }, []);

  const refreshProfile = useCallback(async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (user) await loadProfile(user.id);
    else setProfile(null);
  }, [loadProfile]);

  useEffect(() => {
    let mounted = true;
    (async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (session?.user && mounted) await loadProfile(session.user.id);
      if (mounted) setLoading(false);
    })();
    const { data: sub } = supabase.auth.onAuthStateChange((event, session) => {
      (async () => {
        if (event === 'SIGNED_OUT') {
          setProfile(null);
        } else if (session?.user) {
          await loadProfile(session.user.id);
        }
        setLoading(false);
      })();
    });
    return () => {
      mounted = false;
      sub.subscription.unsubscribe();
    };
  }, [loadProfile]);

  const signOut = useCallback(async () => {
    await supabase.auth.signOut();
    setProfile(null);
  }, []);

  const t = useCallback((key: string) => translate(uiLang, key), [uiLang]);

  const value = useMemo(
    () => ({ profile, loading, uiLang, setUiLang, t, refreshProfile, signOut }),
    [profile, loading, uiLang, setUiLang, t, refreshProfile, signOut]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp(): AppState {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
