import { useState } from 'react';
import {
  Mic,
  LayoutDashboard,
  Globe,
  ShieldCheck,
  LogOut,
  Menu,
  X,
  MessageCircle,
} from 'lucide-react';
import { useApp } from '@/lib/app-context';
import type { Route } from '@/App';

export function Navbar({ route, navigate }: { route: Route; navigate: (r: Route) => void }) {
  const { user, profile, t, uiLang, setUiLang, signOut } = useApp();
  const [menuOpen, setMenuOpen] = useState(false);

  const loggedIn = Boolean(user);
  const isAdmin = profile?.role === 'admin';

  const langs: { code: 'en' | 'te' | 'hi'; label: string }[] = [
    { code: 'en', label: 'EN' },
    { code: 'te', label: 'తె' },
    { code: 'hi', label: 'हिं' },
  ];

  const go = (r: Route) => {
    setMenuOpen(false);
    navigate(r);
  };

  const handleSignOut = async () => {
    setMenuOpen(false);
    await signOut();
    navigate({ name: 'home' });
  };

  const linkCls = (active: boolean) =>
    `rounded-lg px-3 py-2 text-sm font-semibold transition-colors ${
      active ? 'bg-teal-50 text-teal-700' : 'text-navy-600 hover:bg-navy-50 hover:text-navy-900'
    }`;

  return (
    <header className="sticky top-0 z-40 border-b border-navy-100 bg-white/90 backdrop-blur">
      <nav className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <button onClick={() => go({ name: 'home' })} className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-teal-600 text-white shadow-lift">
            <Mic className="h-5 w-5" />
          </span>
          <span className="font-display text-lg font-extrabold text-navy-900">
            LocalLift <span className="text-teal-600">AI</span>
          </span>
        </button>

        <div className="hidden items-center gap-1 md:flex">
          <button className={linkCls(route.name === 'home')} onClick={() => go({ name: 'home' })}>
            {t('nav.home')}
          </button>
          <button className={linkCls(route.name === 'demos')} onClick={() => go({ name: 'demos' })}>
            {t('nav.demo')}
          </button>
          <button
            className={linkCls(route.name === 'translate')}
            onClick={() => go({ name: 'translate' })}
          >
            <span className="inline-flex items-center gap-1">
              <Globe className="h-3.5 w-3.5" /> {t('nav.translate')}
            </span>
          </button>
          <button
            className={linkCls(route.name === 'assistant')}
            onClick={() => go({ name: 'assistant' })}
          >
            <span className="inline-flex items-center gap-1">
              <MessageCircle className="h-3.5 w-3.5" /> {t('nav.assistant')}
            </span>
          </button>
          {loggedIn ? (
            <>
              <button
                className={linkCls(route.name === 'studio')}
                onClick={() => go({ name: 'studio' })}
              >
                {t('nav.studio')}
              </button>
              <button
                className={linkCls(route.name === 'dashboard' || route.name === 'catalogue')}
                onClick={() => go({ name: 'dashboard' })}
              >
                {t('nav.dashboard')}
              </button>
              {isAdmin ? (
                <button
                  className={`inline-flex items-center gap-1.5 ${linkCls(route.name === 'admin')}`}
                  onClick={() => go({ name: 'admin' })}
                >
                  <ShieldCheck className="h-4 w-4" /> {t('nav.admin')}
                </button>
              ) : null}
            </>
          ) : null}
        </div>

        <div className="flex items-center gap-2">
          <div
            className="flex items-center rounded-lg border border-navy-200 p-0.5"
            role="group"
            aria-label="Language"
          >
            {langs.map((l) => (
              <button
                key={l.code}
                onClick={() => setUiLang(l.code)}
                className={`rounded-md px-2 py-1 text-xs font-bold transition-colors ${
                  uiLang === l.code ? 'bg-teal-600 text-white' : 'text-navy-500 hover:text-navy-800'
                }`}
              >
                {l.label}
              </button>
            ))}
          </div>

          {loggedIn ? (
            <>
              <button
                onClick={handleSignOut}
                className="btn-ghost hidden sm:inline-flex"
                title={profile?.full_name ?? user?.email ?? ''}
              >
                <LogOut className="h-4 w-4" /> {t('nav.logout')}
              </button>
              <button
                onClick={() => go({ name: 'dashboard' })}
                className="btn-primary hidden sm:inline-flex"
              >
                <LayoutDashboard className="h-4 w-4" /> {t('nav.dashboard')}
              </button>
            </>
          ) : (
            <>
              <button
                onClick={() => go({ name: 'login' })}
                className="btn-ghost hidden sm:inline-flex"
              >
                {t('nav.login')}
              </button>
              <button
                onClick={() => go({ name: 'register' })}
                className="btn-primary hidden sm:inline-flex"
              >
                {t('nav.register')}
              </button>
            </>
          )}

          <button
            className="rounded-lg p-2 text-navy-600 hover:bg-navy-50 md:hidden"
            onClick={() => setMenuOpen((o) => !o)}
            aria-label="Menu"
            aria-expanded={menuOpen}
          >
            {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </nav>

      {menuOpen ? (
        <div className="border-t border-navy-100 bg-white px-4 py-3 md:hidden">
          <div className="flex flex-col gap-1">
            <button className={linkCls(route.name === 'home')} onClick={() => go({ name: 'home' })}>
              {t('nav.home')}
            </button>
            <button
              className={linkCls(route.name === 'demos')}
              onClick={() => go({ name: 'demos' })}
            >
              {t('nav.demo')}
            </button>
            <button
              className={linkCls(route.name === 'translate')}
              onClick={() => go({ name: 'translate' })}
            >
              {t('nav.translate')}
            </button>
            <button
              className={linkCls(route.name === 'assistant')}
              onClick={() => go({ name: 'assistant' })}
            >
              {t('nav.assistant')}
            </button>
            {loggedIn ? (
              <>
                <button
                  className={linkCls(route.name === 'studio')}
                  onClick={() => go({ name: 'studio' })}
                >
                  {t('nav.studio')}
                </button>
                <button
                  className={linkCls(route.name === 'dashboard')}
                  onClick={() => go({ name: 'dashboard' })}
                >
                  {t('nav.dashboard')}
                </button>
                {isAdmin ? (
                  <button
                    className={linkCls(route.name === 'admin')}
                    onClick={() => go({ name: 'admin' })}
                  >
                    {t('nav.admin')}
                  </button>
                ) : null}
                <button className="btn-ghost justify-start" onClick={handleSignOut}>
                  <LogOut className="h-4 w-4" /> {t('nav.logout')}
                </button>
              </>
            ) : (
              <>
                <button
                  className="btn-secondary justify-start"
                  onClick={() => go({ name: 'login' })}
                >
                  {t('nav.login')}
                </button>
                <button
                  className="btn-primary justify-start"
                  onClick={() => go({ name: 'register' })}
                >
                  {t('nav.register')}
                </button>
              </>
            )}
          </div>
        </div>
      ) : null}
    </header>
  );
}
