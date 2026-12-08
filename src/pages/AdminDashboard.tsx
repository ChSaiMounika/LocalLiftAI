import { useEffect, useState } from 'react';
import {
  ShieldCheck,
  Users,
  Store,
  Wrench,
  CircleCheck,
  CircleDashed,
  Package,
  Activity,
  ShieldAlert,
} from 'lucide-react';
import { useApp } from '@/lib/app-context';
import { supabase } from '@/lib/supabase';
import { Badge, Spinner } from '@/components/ui';
import type { AdminStats, AdminUserRow } from '@/lib/types';
import type { Route } from '@/App';

export function AdminDashboard({ navigate }: { navigate: (r: Route) => void }) {
  const { profile, t } = useApp();
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [users, setUsers] = useState<AdminUserRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [forbidden, setForbidden] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    (async () => {
      if (!profile) return;
      if (profile.role !== 'admin') {
        setForbidden(true);
        setLoading(false);
        return;
      }
      try {
        const [statsRes, usersRes] = await Promise.all([
          supabase.rpc('admin_platform_stats'),
          supabase.rpc('admin_list_users'),
        ]);
        if (statsRes.error) throw statsRes.error;
        if (usersRes.error) throw usersRes.error;
        setStats(statsRes.data as AdminStats);
        setUsers((usersRes.data as AdminUserRow[]) ?? []);
      } catch (e) {
        setError(e instanceof Error ? e.message : 'Failed to load admin data.');
      } finally {
        setLoading(false);
      }
    })();
  }, [profile?.id, profile?.role, profile]);

  if (!profile) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-20 text-center">
        <h1 className="text-2xl font-extrabold text-navy-900">Administrator sign-in required</h1>
        <div className="mt-6 flex justify-center gap-3">
          <button onClick={() => navigate({ name: 'login' })} className="btn-primary">{t('nav.login')}</button>
        </div>
      </div>
    );
  }

  if (loading) return <Spinner label={t('common.loading')} />;

  if (forbidden || profile.role !== 'admin') {
    return (
      <div className="mx-auto max-w-xl px-4 py-24 text-center">
        <ShieldAlert className="mx-auto h-12 w-12 text-red-400" />
        <h1 className="mt-4 text-2xl font-extrabold text-navy-900">Access denied</h1>
        <p className="mt-3 text-navy-500">
          This area is restricted to platform administrators. Your account does not have administrator permissions.
        </p>
      </div>
    );
  }

  const cards: { icon: typeof Users; label: string; value: number | undefined; tone: string }[] = [
    { icon: Users, label: 'Registered users', value: stats?.total_users, tone: 'bg-teal-50 text-teal-600' },
    { icon: Store, label: 'Vendors', value: stats?.total_vendors, tone: 'bg-leaf-50 text-leaf-600' },
    { icon: Wrench, label: 'Service providers', value: stats?.total_service_providers, tone: 'bg-sky-50 text-sky-600' },
    { icon: CircleCheck, label: 'Published profiles', value: stats?.published_profiles, tone: 'bg-emerald-50 text-emerald-600' },
    { icon: CircleDashed, label: 'Pending profiles', value: stats?.pending_profiles, tone: 'bg-amber-50 text-amber-600' },
    { icon: Package, label: 'Catalogue items', value: stats?.total_catalog_items, tone: 'bg-rose-50 text-rose-600' },
    { icon: Activity, label: 'Real events', value: stats?.real_events, tone: 'bg-teal-50 text-teal-600' },
    { icon: ShieldCheck, label: 'Demo events', value: stats?.demo_events, tone: 'bg-navy-100 text-navy-600' },
  ];

  return (
    <div className="mx-auto max-w-7xl animate-fade-up px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex items-center gap-3">
        <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-navy-900 text-white">
          <ShieldCheck className="h-6 w-6" />
        </span>
        <div>
          <h1 className="text-3xl font-extrabold text-navy-900">Admin dashboard</h1>
          <p className="text-sm text-navy-500">Platform-wide statistics and user management</p>
        </div>
      </div>

      {error ? <p className="mt-4 text-sm text-red-600">{error}</p> : null}

      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((c) => (
          <div key={c.label} className="card p-5">
            <span className={`flex h-10 w-10 items-center justify-center rounded-xl ${c.tone}`}>
              <c.icon className="h-5 w-5" />
            </span>
            <p className="mt-3 font-display text-2xl font-extrabold text-navy-900">{c.value ?? '—'}</p>
            <p className="text-xs font-medium text-navy-400">{c.label}</p>
          </div>
        ))}
      </div>

      <div className="card mt-8 overflow-hidden">
        <div className="border-b border-navy-100 px-6 py-4">
          <h2 className="text-lg font-bold text-navy-900">User management</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-navy-100 bg-navy-50/50 text-xs uppercase tracking-wide text-navy-400">
                <th className="px-6 py-3 font-semibold">Name</th>
                <th className="px-6 py-3 font-semibold">Type</th>
                <th className="px-6 py-3 font-semibold">Business</th>
                <th className="px-6 py-3 font-semibold">Status</th>
                <th className="px-6 py-3 font-semibold">Joined</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-navy-50">
              {users.map((u, i) => (
                <tr key={`${u.user_id}-${i}`} className="hover:bg-navy-50/40">
                  <td className="px-6 py-3">
                    <p className="font-semibold text-navy-900">{u.full_name}</p>
                    <p className="text-xs text-navy-400">{u.email}{u.phone ? ` · ${u.phone}` : ''}</p>
                  </td>
                  <td className="px-6 py-3">
                    {u.account_type === 'vendor' ? (
                      <Badge tone="teal">Vendor</Badge>
                    ) : (
                      <Badge tone="gray">Service</Badge>
                    )}
                    {u.role === 'admin' ? <Badge tone="amber">Admin</Badge> : null}
                  </td>
                  <td className="px-6 py-3 text-navy-700">{u.business_name ?? '—'}</td>
                  <td className="px-6 py-3">
                    {u.is_published ? (
                      <Badge tone="teal">Published</Badge>
                    ) : u.business_name ? (
                      <Badge tone="amber">Draft</Badge>
                    ) : (
                      <span className="text-navy-300">—</span>
                    )}
                    {u.is_demo ? <Badge tone="amber">demo</Badge> : null}
                  </td>
                  <td className="px-6 py-3 text-navy-400">
                    {new Date(u.created_at).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' })}
                  </td>
                </tr>
              ))}
              {users.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-8 text-center text-navy-400">No registered users yet.</td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
