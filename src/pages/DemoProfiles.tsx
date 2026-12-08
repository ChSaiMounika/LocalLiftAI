import { useEffect, useState } from 'react';
import { Store, ArrowRight, FlaskConical } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { useApp } from '@/lib/app-context';
import { Alert, Spinner } from '@/components/ui';
import type { Route } from '@/App';
import type { Business } from '@/lib/types';

export function DemoProfiles({ navigate }: { navigate: (r: Route) => void }) {
  const { t } = useApp();
  const [demos, setDemos] = useState<Business[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    (async () => {
      try {
        const { data, error: err } = await supabase
          .from('businesses')
          .select('*')
          .eq('is_demo', true)
          .order('created_at');
        if (err) throw err;
        setDemos((data as Business[]) ?? []);
      } catch (e) {
        setError(e instanceof Error ? e.message : 'Failed to load demo profiles.');
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  return (
    <div className="mx-auto max-w-7xl animate-fade-up px-4 py-12 sm:px-6 lg:px-8">
      <div className="text-center">
        <span className="badge border border-amber-200 bg-amber-50 text-amber-700">
          <FlaskConical className="h-3.5 w-3.5" /> Demonstration mode
        </span>
        <h1 className="mt-4 text-3xl font-extrabold text-navy-900 sm:text-4xl">{t('demo.title')}</h1>
        <p className="mx-auto mt-3 max-w-2xl text-navy-500">{t('demo.subtitle')}</p>
      </div>

      {error ? <div className="mx-auto mt-6 max-w-xl"><Alert kind="error" message={error} /></div> : null}

      {loading ? (
        <Spinner label={t('common.loading')} />
      ) : demos.length === 0 ? (
        <p className="mt-10 text-center text-navy-400">Demo profiles are being set up. Please check back shortly.</p>
      ) : (
        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {demos.map((d) => (
            <button
              key={d.id}
              onClick={() => navigate({ name: 'publicProfile', slug: d.id })}
              className="card group overflow-hidden text-left transition-all duration-300 hover:-translate-y-1 hover:shadow-card"
            >
              <div className="flex h-36 items-center justify-center bg-gradient-to-br from-teal-50 to-leaf-50">
                {d.photo_url ? (
                  <img src={d.photo_url} alt={d.name} className="h-full w-full object-cover" />
                ) : (
                  <Store className="h-10 w-10 text-teal-400" />
                )}
              </div>
              <div className="p-5">
                <span className="badge bg-amber-50 text-amber-700">{t('common.demoData')}</span>
                <h2 className="mt-2 text-lg font-bold text-navy-900">{d.name}</h2>
                <p className="text-sm text-navy-400">{d.category}</p>
                <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-navy-500" dir="auto">
                  {d.description_en || d.description_te}
                </p>
                <span className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-teal-600">
                  {t('common.viewProfile')} <ArrowRight className="h-3.5 w-3.5" />
                </span>
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
