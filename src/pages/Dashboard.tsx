import { useEffect, useMemo, useState } from 'react';
import {
  Eye,
  QrCode,
  MessageCircle,
  Phone,
  Package,
  PieChart,
  TrendingUp,
  Download,
  Printer,
  Share2,
  Copy,
  ExternalLink,
  Loader2,
  Upload,
} from 'lucide-react';
import { useApp } from '@/lib/app-context';
import { supabase } from '@/lib/supabase';
import {
  getOrCreateBusiness,
  logEvent,
  profileCompletion,
  profileUrl,
  qrProfileUrl,
} from '@/lib/data';
import { drawQrToCanvas, qrToCanvas } from '@/lib/qr';
import { Alert, Badge, Field, Modal, Spinner } from '@/components/ui';
import type { Route } from '@/App';
import type { Business, CatalogItem, EventType } from '@/lib/types';

const RANGES = [
  { label: '7 days', days: 7 },
  { label: '30 days', days: 30 },
  { label: '90 days', days: 90 },
];

const EVENT_LABELS: Record<EventType, string> = {
  profile_view: 'Profile view',
  qr_scan: 'QR scan',
  whatsapp_click: 'WhatsApp click',
  call_click: 'Call click',
  pdf_download: 'PDF download',
  share_click: 'Share click',
};

export function Dashboard({ navigate }: { navigate: (r: Route) => void }) {
  const { user, profile, t, refreshProfile, signOut } = useApp();
  const [business, setBusiness] = useState<Business | null>(null);
  const [items, setItems] = useState<CatalogItem[]>([]);
  const [events, setEvents] = useState<
    { event_type: EventType; is_demo: boolean; created_at: string }[]
  >([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [range, setRange] = useState(30);
  const [qrOpen, setQrOpen] = useState(false);
  const [publishBusy, setPublishBusy] = useState(false);
  const [copied, setCopied] = useState(false);
  const [photoBusy, setPhotoBusy] = useState(false);
  const [photoError, setPhotoError] = useState('');

  useEffect(() => {
    (async () => {
      if (!profile?.user_id) {
        setLoading(false);
        return;
      }
      try {
        const b = await getOrCreateBusiness(profile, profile.user_id);
        setBusiness(b);
        const [itemsRes, eventsRes] = await Promise.all([
          supabase.from('catalog_items').select('*').eq('business_id', b.id).order('sort_order'),
          supabase
            .from('analytics_events')
            .select('event_type, is_demo, created_at')
            .eq('business_id', b.id)
            .gte('created_at', new Date(Date.now() - 90 * 86400_000).toISOString())
            .order('created_at', { ascending: true }),
        ]);
        setItems((itemsRes.data as CatalogItem[]) ?? []);
        setEvents((eventsRes.data as typeof events) ?? []);
      } catch (e) {
        setError(e instanceof Error ? e.message : 'Failed to load dashboard.');
      } finally {
        setLoading(false);
      }
    })();
  }, [profile?.user_id, profile?.full_name, profile]);

  const url = business ? profileUrl(business.id) : '';
  const scanUrl = business ? qrProfileUrl(business.id) : '';

  const stats = useMemo(() => {
    const since = Date.now() - range * 86400_000;
    const scoped = events.filter((e) => new Date(e.created_at).getTime() >= since);
    const count = (type: EventType, demo: boolean | null = null) =>
      scoped.filter((e) => e.event_type === type && (demo === null || e.is_demo === demo)).length;
    return {
      views: count('profile_view'),
      scans: count('qr_scan'),
      whatsapp: count('whatsapp_click'),
      calls: count('call_click'),
      real: scoped.filter((e) => !e.is_demo).length,
      demo: scoped.filter((e) => e.is_demo).length,
    };
  }, [events, range]);

  const dailySeries = useMemo(() => {
    const days = range <= 7 ? 7 : range <= 30 ? 30 : 12;
    const buckets: { label: string; real: number; demo: number }[] = [];
    const now = new Date();
    for (let i = days - 1; i >= 0; i--) {
      const d = new Date(now);
      if (range <= 30) d.setDate(d.getDate() - i);
      else d.setMonth(d.getMonth() - i);
      const key = range <= 30 ? d.toISOString().slice(0, 10) : d.toISOString().slice(0, 7);
      buckets.push({ label: key, real: 0, demo: 0 });
    }
    for (const e of events) {
      const key = range <= 30 ? e.created_at.slice(0, 10) : e.created_at.slice(0, 7);
      const b = buckets.find((x) => x.label === key);
      if (!b) continue;
      if (e.is_demo) b.demo++;
      else b.real++;
    }
    return buckets;
  }, [events, range]);

  const completion = profileCompletion(business);

  async function togglePublish() {
    if (!business) return;
    setPublishBusy(true);
    setError('');
    try {
      const next = !business.is_published;
      const { data, error: err } = await supabase
        .from('businesses')
        .update({ is_published: next })
        .eq('id', business.id)
        .select()
        .single();
      if (err) throw err;
      setBusiness(data as Business);
      if (next) {
        await supabase.from('qr_codes').insert({
          business_id: business.id,
          user_id: business.user_id,
          profile_url: url,
        });
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Publishing failed.');
    } finally {
      setPublishBusy(false);
    }
  }

  async function uploadPhoto(file: File) {
    if (!business || !profile?.user_id) return;
    setPhotoBusy(true);
    setPhotoError('');
    try {
      const ext = file.name.split('.').pop() ?? 'jpg';
      const path = `${profile.user_id}/profile-${Date.now()}.${ext}`;
      const { error: upErr } = await supabase.storage
        .from('catalog-images')
        .upload(path, file, { contentType: file.type, upsert: true });
      if (upErr) throw upErr;
      const {
        data: { publicUrl },
      } = supabase.storage.from('catalog-images').getPublicUrl(path);
      const { data, error: dbErr } = await supabase
        .from('businesses')
        .update({ photo_url: publicUrl })
        .eq('id', business.id)
        .select()
        .single();
      if (dbErr) throw dbErr;
      setBusiness(data as Business);
    } catch (e) {
      setPhotoError(e instanceof Error ? e.message : 'Upload failed.');
    } finally {
      setPhotoBusy(false);
    }
  }

  if (!user) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-20 text-center">
        <h1 className="text-2xl font-extrabold text-navy-900">Sign in to see your dashboard</h1>
        <div className="mt-6 flex justify-center gap-3">
          <button onClick={() => navigate({ name: 'login' })} className="btn-primary">
            Sign in
          </button>
          <button onClick={() => navigate({ name: 'register' })} className="btn-secondary">
            Create account
          </button>
        </div>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-20 text-center">
        <h1 className="text-2xl font-extrabold text-navy-900">Finishing your account setup</h1>
        <p className="mt-2 text-sm text-navy-500">
          You are signed in, but your profile is not ready yet.
        </p>
        <div className="mt-6 flex justify-center gap-3">
          <button onClick={() => refreshProfile()} className="btn-primary">
            Try again
          </button>
          <button
            onClick={async () => {
              await signOut();
              navigate({ name: 'home' });
            }}
            className="btn-secondary"
          >
            Sign out
          </button>
        </div>
      </div>
    );
  }

  if (loading || !business) return <Spinner label={t('common.loading')} />;

  const maxDaily = Math.max(1, ...dailySeries.map((d) => d.real + d.demo));

  const statCards: { icon: typeof Eye; label: string; value: number | string; tone: string }[] = [
    { icon: Eye, label: t('dashboard.views'), value: stats.views, tone: 'bg-teal-50 text-teal-600' },
    { icon: QrCode, label: t('dashboard.scans'), value: stats.scans, tone: 'bg-leaf-50 text-leaf-600' },
    {
      icon: MessageCircle,
      label: t('dashboard.whatsapp'),
      value: stats.whatsapp,
      tone: 'bg-emerald-50 text-emerald-600',
    },
    { icon: Phone, label: t('dashboard.calls'), value: stats.calls, tone: 'bg-sky-50 text-sky-600' },
    {
      icon: Package,
      label: t('dashboard.products'),
      value: items.length,
      tone: 'bg-amber-50 text-amber-600',
    },
  ];

  return (
    <div className="mx-auto max-w-7xl animate-fade-up px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-navy-900">{t('dashboard.title')}</h1>
          <p className="mt-1 text-sm text-navy-500">
            Counts below are saved events for this business. Zeros mean no events yet. The chart
            separates genuine activity from labelled demonstration events.
          </p>
          <p className="mt-1 text-navy-500">
            {business.name} ·{' '}
            {business.is_published ? (
              <Badge tone="teal">Published</Badge>
            ) : (
              <Badge tone="amber">Draft — not published</Badge>
            )}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button onClick={() => navigate({ name: 'studio' })} className="btn-secondary">
            AI Studio
          </button>
          <button onClick={() => navigate({ name: 'catalogue' })} className="btn-secondary">
            Catalogue
          </button>
          <button
            onClick={() => navigate({ name: 'publicProfile', slug: business.id })}
            className="btn-secondary"
          >
            <ExternalLink className="h-4 w-4" /> {t('common.viewProfile')}
          </button>
          <button onClick={togglePublish} disabled={publishBusy} className="btn-primary">
            {publishBusy ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
            {business.is_published ? t('common.unpublish') : t('common.publish')}
          </button>
        </div>
      </div>

      {error ? (
        <div className="mt-4">
          <Alert kind="error" message={error} />
        </div>
      ) : null}

      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {statCards.map((s) => (
          <div key={s.label} className="card p-5">
            <span className={`flex h-10 w-10 items-center justify-center rounded-xl ${s.tone}`}>
              <s.icon className="h-5 w-5" />
            </span>
            <p className="mt-3 font-display text-2xl font-extrabold text-navy-900">{s.value}</p>
            <p className="text-xs font-medium text-navy-400">{s.label}</p>
          </div>
        ))}
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <div className="card p-6 lg:col-span-2">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="flex items-center gap-2 text-lg font-bold text-navy-900">
              <TrendingUp className="h-5 w-5 text-teal-600" /> Activity over time
            </h2>
            <div className="flex rounded-lg border border-navy-200 p-0.5">
              {RANGES.map((r) => (
                <button
                  key={r.days}
                  onClick={() => setRange(r.days)}
                  className={`rounded-md px-3 py-1 text-xs font-bold transition-colors ${
                    range === r.days
                      ? 'bg-teal-600 text-white'
                      : 'text-navy-500 hover:text-navy-800'
                  }`}
                >
                  {r.label}
                </button>
              ))}
            </div>
          </div>
          <div className="mt-6 flex h-44 items-end gap-1" role="img" aria-label="Activity chart">
            {dailySeries.map((d, i) => {
              const total = d.real + d.demo;
              const hPct = (total / maxDaily) * 100;
              const realShare = total ? (d.real / total) * 100 : 0;
              return (
                <div
                  key={i}
                  className="group relative flex h-full flex-1 items-end"
                  title={`${d.label}: ${d.real} real, ${d.demo} demo`}
                >
                  <div
                    className="w-full overflow-hidden rounded-t-md bg-navy-100 transition-all"
                    style={{ height: `${Math.max(hPct, total ? 4 : 2)}%` }}
                  >
                    <div className="h-full bg-teal-500" style={{ width: `${realShare}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
          <div className="mt-3 flex gap-4 text-xs text-navy-400">
            <span className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-sm bg-teal-500" /> Genuine customer activity
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-sm bg-navy-200" /> Demonstration data
            </span>
          </div>
        </div>

        <div className="space-y-6">
          <div className="card p-6">
            <h2 className="flex items-center gap-2 text-lg font-bold text-navy-900">
              <PieChart className="h-5 w-5 text-teal-600" /> {t('dashboard.completion')}
            </h2>
            <div className="mt-4 h-3 overflow-hidden rounded-full bg-navy-100">
              <div
                className="h-full rounded-full bg-gradient-to-r from-teal-500 to-leaf-500 transition-all duration-700"
                style={{ width: `${completion}%` }}
              />
            </div>
            <p className="mt-2 text-sm font-bold text-teal-700">{completion}% complete</p>
            <ul className="mt-4 space-y-1.5 text-sm text-navy-500">
              {!business.category && <li>Add a business category</li>}
              {!business.description_en && !business.description_te && (
                <li>Add a description in AI Studio</li>
              )}
              {!business.photo_url && <li>Upload a profile photo</li>}
              {!business.opening_hours && <li>Add opening hours</li>}
              {completion === 100 && <li className="font-semibold text-leaf-600">Ready to publish</li>}
            </ul>
          </div>

          <div className="card p-6 text-center">
            <h2 className="flex items-center justify-center gap-2 text-lg font-bold text-navy-900">
              <QrCode className="h-5 w-5 text-teal-600" /> QR identity
            </h2>
            <div className="mx-auto mt-4 w-fit rounded-2xl border border-navy-100 p-3">
              <QrCanvas value={scanUrl} />
            </div>
            <p className="mt-2 text-xs text-navy-400">
              This code opens a trackable link. A scan is counted when that link is opened, not when
              you download the image.
            </p>
            <div className="mt-4 flex flex-wrap justify-center gap-2">
              <button onClick={() => setQrOpen(true)} className="btn-primary">
                <Download className="h-4 w-4" /> QR options
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="card mt-6 p-6">
        <h2 className="text-lg font-bold text-navy-900">{t('dashboard.activity')}</h2>
        {events.length === 0 ? (
          <p className="mt-3 text-sm text-navy-400">
            No activity yet. Share your QR code to start collecting real scans.
          </p>
        ) : (
          <ul className="mt-4 divide-y divide-navy-50">
            {[...events]
              .reverse()
              .slice(0, 8)
              .map((e, i) => (
                <li key={i} className="flex items-center justify-between py-2.5 text-sm">
                  <span className="flex items-center gap-2 text-navy-700">
                    {EVENT_LABELS[e.event_type]}
                    {e.is_demo ? <Badge tone="amber">demo</Badge> : null}
                  </span>
                  <span className="text-xs text-navy-300">
                    {new Date(e.created_at).toLocaleDateString(undefined, {
                      month: 'short',
                      day: 'numeric',
                    })}
                  </span>
                </li>
              ))}
          </ul>
        )}
      </div>

      <QrModal
        open={qrOpen}
        onClose={() => setQrOpen(false)}
        url={url}
        scanUrl={scanUrl}
        businessName={business.name}
        businessId={business.id}
        isDemo={business.is_demo}
        copied={copied}
        setCopied={setCopied}
      />

      <BusinessEditor business={business} onSaved={setBusiness} />

      <div className="card mt-6 p-6">
        <h2 className="text-lg font-bold text-navy-900">Profile photo</h2>
        <div className="mt-4 flex flex-wrap items-center gap-4">
          {business.photo_url ? (
            <img
              src={business.photo_url}
              alt="Business"
              className="h-16 w-16 rounded-2xl object-cover"
            />
          ) : (
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-navy-50 text-navy-300">
              <Upload className="h-6 w-6" />
            </div>
          )}
          <label className="btn-secondary cursor-pointer">
            {photoBusy ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Upload className="h-4 w-4" />
            )}
            Upload photo
            <input
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) uploadPhoto(f);
              }}
            />
          </label>
          {photoError ? (
            <div className="w-full">
              <Alert kind="error" message={photoError} />
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}

function QrCanvas({ value, width = 220 }: { value: string; width?: number }) {
  return (
    <canvas
      aria-label="QR code"
      ref={(el) => {
        if (el && value) drawQrToCanvas(el, value, { width });
      }}
    />
  );
}

function QrModal({
  open,
  onClose,
  url,
  scanUrl,
  businessName,
  businessId,
  isDemo,
  copied,
  setCopied,
}: {
  open: boolean;
  onClose: () => void;
  url: string;
  scanUrl: string;
  businessName: string;
  businessId: string;
  isDemo: boolean;
  copied: boolean;
  setCopied: (v: boolean) => void;
}) {
  async function downloadPng() {
    const canvas = await qrToCanvas(scanUrl, { width: 1024 });
    canvas.toBlob((blob) => {
      if (!blob) return;
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = `${businessName.replace(/\s+/g, '-').toLowerCase()}-qr.png`;
      a.click();
      URL.revokeObjectURL(a.href);
    }, 'image/png');
  }

  async function printQr() {
    const win = window.open('', '_blank', 'width=520,height=680');
    if (!win) return;
    const canvas = await qrToCanvas(scanUrl, { width: 640 });
    win.document.write(
      `<html><head><title>${businessName} — QR</title></head><body style="font-family:sans-serif;text-align:center;padding:40px">
      <h2 style="color:#1e7f81">${businessName}</h2>
      <p>Scan to view the full profile</p>
      <img src="${canvas.toDataURL('image/png')}" width="320" />
      <p style="color:#666;font-size:12px">Powered by LocalLift AI</p></body></html>`
    );
    win.document.close();
    win.focus();
    setTimeout(() => win.print(), 300);
  }

  async function shareQr() {
    if (navigator.share) {
      await navigator.share({
        title: businessName,
        text: `View ${businessName} on LocalLift AI`,
        url,
      });
    } else {
      await navigator.clipboard.writeText(url);
      setCopied(true);
    }
    logEvent(businessId, 'share_click', isDemo);
  }

  return (
    <Modal open={open} onClose={onClose} title="QR code identity">
      <div className="flex flex-col items-center">
        <div className="rounded-2xl border border-navy-100 p-4">
          <QrCanvas value={scanUrl} width={256} />
        </div>
        <p className="mt-3 max-w-xs break-all text-center text-xs text-navy-400">{scanUrl}</p>
        <div className="mt-5 grid w-full grid-cols-2 gap-2">
          <button onClick={downloadPng} className="btn-primary">
            <Download className="h-4 w-4" /> PNG
          </button>
          <button onClick={printQr} className="btn-secondary">
            <Printer className="h-4 w-4" /> Print
          </button>
          <button onClick={shareQr} className="btn-secondary">
            <Share2 className="h-4 w-4" /> Share
          </button>
          <button
            onClick={async () => {
              await navigator.clipboard.writeText(url);
              setCopied(true);
            }}
            className="btn-secondary"
          >
            <Copy className="h-4 w-4" /> {copied ? 'Copied' : 'Copy link'}
          </button>
        </div>
      </div>
    </Modal>
  );
}

function BusinessEditor({
  business,
  onSaved,
}: {
  business: Business;
  onSaved: (b: Business) => void;
}) {
  const [form, setForm] = useState(business);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    setForm(business);
  }, [business]);

  async function save() {
    setBusy(true);
    setError('');
    setMessage('');
    const { data, error: updateError } = await supabase
      .from('businesses')
      .update({
        name: form.name.trim(),
        category: form.category.trim(),
        description_en: form.description_en,
        description_te: form.description_te,
        phone: form.phone.trim(),
        whatsapp: form.whatsapp.trim() || form.phone.trim(),
        address: form.address,
        city: form.city,
        opening_hours: form.opening_hours,
        products_text: form.products_text,
        services_text: form.services_text,
        prices_text: form.prices_text,
      })
      .eq('id', business.id)
      .select()
      .single();
    setBusy(false);
    if (updateError) {
      setError(updateError.message);
      return;
    }
    onSaved(data as Business);
    setMessage(
      'Business details saved. They appear on the public page only while the profile is published.'
    );
  }

  return (
    <section className="card mt-6 p-6">
      <h2 className="text-lg font-bold text-navy-900">Business details</h2>
      <p className="mt-1 text-sm text-navy-500">
        Update the facts customers should see. Empty fields stay empty.
      </p>
      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <Field
          label="Business name"
          value={form.name}
          onChange={(v) => setForm({ ...form, name: v })}
        />
        <Field
          label="Category"
          value={form.category}
          onChange={(v) => setForm({ ...form, category: v })}
        />
        <Field label="Phone" value={form.phone} onChange={(v) => setForm({ ...form, phone: v })} />
        <Field
          label="WhatsApp number"
          value={form.whatsapp}
          onChange={(v) => setForm({ ...form, whatsapp: v })}
        />
        <Field
          label="City or district"
          value={form.city}
          onChange={(v) => setForm({ ...form, city: v })}
        />
        <Field
          label="Hours"
          value={form.opening_hours}
          onChange={(v) => setForm({ ...form, opening_hours: v })}
        />
      </div>
      <label className="label-text mt-4">Address</label>
      <textarea
        className="input-field"
        rows={2}
        value={form.address}
        onChange={(e) => setForm({ ...form, address: e.target.value })}
      />
      <label className="label-text mt-4">Description (English)</label>
      <textarea
        className="input-field"
        rows={3}
        dir="auto"
        value={form.description_en}
        onChange={(e) => setForm({ ...form, description_en: e.target.value })}
      />
      <label className="label-text mt-4">Description (Telugu)</label>
      <textarea
        className="input-field"
        rows={3}
        dir="auto"
        value={form.description_te}
        onChange={(e) => setForm({ ...form, description_te: e.target.value })}
      />
      <label className="label-text mt-4">Products</label>
      <textarea
        className="input-field"
        rows={2}
        dir="auto"
        value={form.products_text}
        onChange={(e) => setForm({ ...form, products_text: e.target.value })}
      />
      <label className="label-text mt-4">Services</label>
      <textarea
        className="input-field"
        rows={2}
        dir="auto"
        value={form.services_text}
        onChange={(e) => setForm({ ...form, services_text: e.target.value })}
      />
      <label className="label-text mt-4">Prices you want shown as text</label>
      <textarea
        className="input-field"
        rows={2}
        value={form.prices_text}
        onChange={(e) => setForm({ ...form, prices_text: e.target.value })}
      />
      <button type="button" className="btn-primary mt-4" disabled={busy} onClick={save}>
        {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : null} Save details
      </button>
      {message ? (
        <div className="mt-3">
          <Alert kind="success" message={message} />
        </div>
      ) : null}
      {error ? (
        <div className="mt-3">
          <Alert kind="error" message={error} />
        </div>
      ) : null}
    </section>
  );
}
