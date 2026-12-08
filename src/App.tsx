  import { useCallback, useEffect, useState } from 'react';
  import { AppProvider, useApp } from '@/lib/app-context';
  import { Navbar } from '@/components/Navbar';
  import { Landing } from '@/pages/Landing';
  import { AuthPage } from '@/pages/AuthPage';
  import { AiStudio } from '@/pages/AiStudio';
  import { Dashboard } from '@/pages/Dashboard';
  import { Catalogue } from '@/pages/Catalogue';
  import { PublicProfile } from '@/pages/PublicProfile';
  import { DemoProfiles } from '@/pages/DemoProfiles';
  import { AdminDashboard } from '@/pages/AdminDashboard';
  import { AboutPage, ContactPage, PrivacyPage } from '@/pages/InfoPages';
  import { AssistantChat } from '@/components/AssistantChat';
  import { TranslatorPanel } from '@/components/TranslatorPanel';
  import { AssistantWidget } from '@/components/AssistantWidget';
  import { supabase } from '@/lib/supabase';

  export type Route =
    | { name: 'home' }
    | { name: 'login' }
    | { name: 'register' }
    | { name: 'studio' }
    | { name: 'dashboard' }
    | { name: 'catalogue' }
    | { name: 'admin' }
    | { name: 'demos' }
    | { name: 'translate' }
    | { name: 'assistant' }
    | { name: 'about' }
    | { name: 'privacy' }
    | { name: 'contact' }
    | { name: 'publicProfile'; slug: string; viaQr?: boolean };

  function parseHash(): Route {
    const hash = window.location.hash.replace(/^#/, '') || '/';
    const [, seg, param] = hash.split('/');
    switch (seg) {
      case 'login':
        return { name: 'login' };
      case 'register':
        return { name: 'register' };
      case 'studio':
        return { name: 'studio' };
      case 'dashboard':
        return { name: 'dashboard' };
      case 'catalogue':
        return { name: 'catalogue' };
      case 'admin':
        return { name: 'admin' };
      case 'demos':
        return { name: 'demos' };
      case 'translate':
        return { name: 'translate' };
      case 'assistant':
        return { name: 'assistant' };
      case 'about':
        return { name: 'about' };
      case 'privacy':
        return { name: 'privacy' };
      case 'contact':
        return { name: 'contact' };
      case 'qr':
        return param ? { name: 'publicProfile', slug: decodeURIComponent(param), viaQr: true } : { name: 'home' };
      case 'b':
        return param ? { name: 'publicProfile', slug: decodeURIComponent(param) } : { name: 'home' };
      default:
        return { name: 'home' };
    }
  }

  function routeToHash(r: Route): string {
    switch (r.name) {
      case 'home':
        return '#/';
      case 'publicProfile':
        return `#/b/${r.slug}`;
      default:
        return `#/${r.name}`;
    }
  }

  function Shell() {
    const { loading } = useApp();
    const [route, setRoute] = useState<Route>(() => parseHash());

    useEffect(() => {
      const onHash = () => {
        setRoute(parseHash());
        window.scrollTo({ top: 0 });
      };
      window.addEventListener('hashchange', onHash);
      return () => window.removeEventListener('hashchange', onHash);
    }, []);

    const navigate = useCallback((r: Route) => {
      window.location.hash = routeToHash(r);
    }, []);

    if (loading) {
      return (
        <div className="flex min-h-screen items-center justify-center bg-white">
          <div className="h-10 w-10 animate-spin rounded-full border-4 border-teal-200 border-t-teal-600" />
        </div>
      );
    }

    return (
      <div className="flex min-h-screen flex-col">
        <Navbar route={route} navigate={navigate} />
        <main className="flex-1">
          {route.name === 'home' ? <Landing navigate={navigate} /> : null}
          {route.name === 'login' ? <AuthPage mode="login" navigate={navigate} /> : null}
          {route.name === 'register' ? <AuthPage mode="register" navigate={navigate} /> : null}
          {route.name === 'studio' ? <AiStudio navigate={navigate} /> : null}
          {route.name === 'dashboard' ? <Dashboard navigate={navigate} /> : null}
          {route.name === 'catalogue' ? <Catalogue navigate={navigate} /> : null}
          {route.name === 'admin' ? <AdminDashboard navigate={navigate} /> : null}
          {route.name === 'demos' ? <DemoProfiles navigate={navigate} /> : null}
          {route.name === 'translate' ? (
            <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
              <h1 className="text-3xl font-extrabold text-navy-900">Speak in your language</h1>
              <p className="mt-2 text-sm text-navy-500">
                Translation uses MyMemory for listed language pairs, or OpenAI when OPENAI_API_KEY is set on the assistant function. Odia and Assamese are listed for speech only.
              </p>
              <div className="card mt-6 p-5 sm:p-6">
                <TranslatorPanel />
              </div>
            </div>
          ) : null}
          {route.name === 'assistant' ? (
            <div className="mx-auto flex h-[calc(100vh-8rem)] max-w-3xl flex-col px-4 py-8 sm:px-6">
              <h1 className="text-3xl font-extrabold text-navy-900">LocalLift AI Assistant</h1>
              <p className="mt-1 text-sm text-navy-500">Your Business Growth Guide</p>
              <div className="card mt-4 min-h-0 flex-1 p-4">
                <AssistantChat page="assistant" large />
              </div>
            </div>
          ) : null}
          {route.name === 'about' ? <AboutPage navigate={navigate} /> : null}
          {route.name === 'privacy' ? <PrivacyPage /> : null}
          {route.name === 'contact' ? <ContactPage navigate={navigate} /> : null}
          {route.name === 'publicProfile' ? <PublicProfile id={route.slug} viaQr={route.viaQr} /> : null}
        </main>
        <Footer navigate={navigate} />
        <AssistantWidget route={route} />
      </div>
    );
  }

  function Footer({ navigate }: { navigate: (r: Route) => void }) {
    return (
      <footer className="border-t border-navy-100 bg-white py-8">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 sm:px-6 sm:flex-row lg:px-8">
          <p className="text-sm text-navy-400">
            © {new Date().getFullYear()} LocalLift AI. <span data-i18n="footer.rights">All rights reserved.</span>
          </p>
          <div className="flex flex-wrap justify-center gap-4 text-sm text-navy-400">
            <button onClick={() => navigate({ name: 'about' })} className="hover:text-teal-600">About</button>
            <button onClick={() => navigate({ name: 'contact' })} className="hover:text-teal-600">Contact</button>
            <button onClick={() => navigate({ name: 'privacy' })} className="hover:text-teal-600">Privacy</button>
            <button onClick={() => navigate({ name: 'demos' })} className="hover:text-teal-600">Explore businesses</button>
          </div>
        </div>
      </footer>
    );
  }

  function DemoSeeder() {
    useEffect(() => {
      (async () => {
        try {
          const { count, error } = await supabase
            .from('businesses')
            .select('id', { count: 'exact', head: true })
            .eq('is_demo', true);
          if (error || (count ?? 0) > 0) return;
          await supabase.rpc('seed_demo_data');
        } catch {
          /* seeding is best-effort */
        }
      })();
    }, []);
    return null;
  }

  function App() {
    return (
      <AppProvider>
        <DemoSeeder />
        <Shell />
      </AppProvider>
    );
  }

  export default App;
