import { useEffect, useMemo, useState } from 'react';
import {
  Mic,
  Square,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
  CheckCircle2,
  Languages,
  Info,
  Loader2,
} from 'lucide-react';
import { useApp } from '@/lib/app-context';
import { useVoiceRecorder } from '@/lib/useVoiceRecorder';
import { supabase } from '@/lib/supabase';
import { getOrCreateBusiness } from '@/lib/data';
import { Alert, Badge, Spinner } from '@/components/ui';
import type { Route } from '@/App';
import type { Business } from '@/lib/types';

const LANGS: { value: string; label: string }[] = [
  { value: 'auto', label: 'Auto-detect (browser decides)' },
  { value: 'te-IN', label: 'తెలుగు Telugu' },
  { value: 'hi-IN', label: 'हिन्दी Hindi' },
  { value: 'ta-IN', label: 'தமிழ் Tamil' },
  { value: 'kn-IN', label: 'ಕನ್ನಡ Kannada' },
  { value: 'ml-IN', label: 'മലയാളം Malayalam' },
  { value: 'bn-IN', label: 'বাংলা Bengali' },
  { value: 'mr-IN', label: 'मराठी Marathi' },
  { value: 'gu-IN', label: 'ગુજરાતી Gujarati' },
  { value: 'pa-IN', label: 'ਪੰਜਾਬੀ Punjabi' },
  { value: 'or-IN', label: 'ଓଡ଼ିଆ Odia' },
  { value: 'ur-PK', label: 'اردو Urdu' },
  { value: 'as-IN', label: 'অসমীয়া Assamese' },
  { value: 'en-IN', label: 'English (India)' },
  { value: 'en-US', label: 'English (US)' },
  { value: 'es-ES', label: 'Español' },
  { value: 'fr-FR', label: 'Français' },
  { value: 'ar-SA', label: 'العربية' },
];

interface AiResult {
  name?: string;
  category?: string;
  description_en?: string;
  description_te?: string;
  products_text?: string;
  services_text?: string;
  prices_text?: string;
  opening_hours?: string;
  city?: string;
  highlights?: string[];
  follow_up_question?: string;
  engine: 'openai' | 'local';
}

export function AiStudio({ navigate }: { navigate: (r: Route) => void }) {
  const { profile, t } = useApp();
  const [lang, setLang] = useState('te-IN');
  const [business, setBusiness] = useState<Business | null>(null);
  const [loading, setLoading] = useState(true);
  const [aiResult, setAiResult] = useState<AiResult | null>(null);
  const [aiBusy, setAiBusy] = useState(false);
  const [aiError, setAiError] = useState('');
  const [saved, setSaved] = useState(false);
  const [saveError, setSaveError] = useState('');

  const rec = useVoiceRecorder(lang);

  useEffect(() => {
    (async () => {
      if (!profile?.user_id) {
        setLoading(false);
        return;
      }
      try {
        const b = await getOrCreateBusiness(profile, profile.user_id);
        setBusiness(b);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    })();
  }, [profile?.user_id, profile?.full_name, profile]);

  useEffect(() => {
    rec.changeLang(lang);
  }, [lang, rec]);

  const fullTranscript = useMemo(
    () => (rec.transcript + (rec.interim ? ` ${rec.interim}` : '')).trim(),
    [rec.transcript, rec.interim]
  );

  async function generate() {
    if (!fullTranscript) return;
    setAiBusy(true);
    setAiError('');
    setSaved(false);
    try {
      const preferred = lang.startsWith('te') ? 'te' : lang.startsWith('hi') ? 'hi' : 'en';
      const apiUrl = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/assistant`;
      const res = await fetch(apiUrl, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ transcript: fullTranscript, preferred_language: preferred, intent: 'extract' }),
      });
      if (!res.ok) throw new Error(`AI service error (${res.status})`);
      const data = (await res.json()) as AiResult;
      if (!data || typeof data !== 'object' || !('engine' in data)) {
        throw new Error('Unexpected AI response');
      }
      setAiResult(data);
    } catch (e) {
      setAiError(e instanceof Error ? e.message : 'AI generation failed. Please retry.');
    } finally {
      setAiBusy(false);
    }
  }

  async function approve() {
    if (!aiResult || !business || !profile?.user_id) return;
    setAiBusy(true);
    setSaveError('');
    try {
      const patch: Partial<Business> = {
        name: aiResult.name?.trim() ? aiResult.name.trim() : business.name,
        category: aiResult.category ?? business.category,
        description_en: aiResult.description_en ?? business.description_en,
        description_te: aiResult.description_te ?? business.description_te,
        products_text: aiResult.products_text ?? business.products_text,
        services_text: aiResult.services_text ?? business.services_text,
        prices_text: aiResult.prices_text ?? business.prices_text,
        opening_hours: aiResult.opening_hours ?? business.opening_hours,
        city: aiResult.city ?? business.city,
        highlights: aiResult.highlights?.length ? aiResult.highlights : business.highlights,
      };
      const { data, error } = await supabase
        .from('businesses')
        .update(patch)
        .eq('id', business.id)
        .select()
        .single();
      if (error) throw error;
      setBusiness(data as Business);
      await supabase.from('sessions').insert({
        user_id: profile.user_id,
        business_id: business.id,
        transcript: fullTranscript,
        detected_language: lang,
        ai_output: aiResult,
        status: 'approved',
      });
      setSaved(true);
    } catch (e) {
      setSaveError(e instanceof Error ? e.message : 'Could not save. Please retry.');
    } finally {
      setAiBusy(false);
    }
  }

  if (loading) return <Spinner label={t('common.loading')} />;

  if (!profile) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-20 text-center">
        <h1 className="text-2xl font-extrabold text-navy-900">Sign in to use the AI Studio</h1>
        <p className="mt-3 text-navy-500">
          The AI Studio records your voice and builds your business profile. Create a free account or sign in to start.
        </p>
        <div className="mt-6 flex justify-center gap-3">
          <button onClick={() => navigate({ name: 'register' })} className="btn-primary">Create account</button>
          <button onClick={() => navigate({ name: 'login' })} className="btn-secondary">Sign in</button>
        </div>
      </div>
    );
  }

  const recording = rec.state === 'recording';
  const paused = rec.state === 'paused';

  return (
    <div className="mx-auto max-w-4xl animate-fade-up px-4 py-10 sm:px-6">
      <div className="text-center">
        <span className="badge border border-teal-200 bg-teal-50 text-teal-700">
          <Sparkles className="h-3.5 w-3.5" /> {t('studio.title')}
        </span>
        <h1 className="mt-4 text-3xl font-extrabold text-navy-900 sm:text-4xl">{t('studio.title')}</h1>
        <p className="mt-2 text-navy-500">{t('studio.subtitle')}</p>
      </div>

      <div className="card mt-8 p-6 sm:p-8">
        {/* Language picker */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex-1">
            <label className="label-text">{t('studio.language')}</label>
            <select className="input-field" value={lang} onChange={(e) => setLang(e.target.value)}>
              {LANGS.map((l) => (
                <option key={l.value} value={l.value}>{l.label}</option>
              ))}
            </select>
          </div>
          <div className="flex items-center gap-2 text-xs text-navy-400 sm:pt-5">
            <Info className="h-3.5 w-3.5" />
            <span>Chrome/Edge detect language automatically; manual pick improves accuracy.</span>
          </div>
        </div>

        {/* Recorder */}
        <div className="mt-8 flex flex-col items-center">
          <div className="relative flex h-32 w-32 items-center justify-center">
            {recording ? (
              <span className="absolute h-32 w-32 animate-pulse-ring rounded-full bg-teal-400/40" />
            ) : null}
            <button
              onClick={() => (recording ? rec.pause() : paused ? rec.resume() : rec.start())}
              disabled={rec.state === 'unsupported'}
              className={`relative flex h-24 w-24 items-center justify-center rounded-full text-white transition-all duration-300 focus:outline-none focus-visible:ring-4 focus-visible:ring-teal-300 ${
                recording
                  ? 'bg-red-500 hover:bg-red-600'
                  : 'bg-teal-600 shadow-lift hover:bg-teal-700'
              }`}
              aria-label={recording ? t('studio.pause') : paused ? t('studio.resume') : t('studio.record')}
            >
              {recording ? <Pause className="h-10 w-10" /> : paused ? <Play className="h-10 w-10" /> : <Mic className="h-10 w-10" />}
            </button>
          </div>

          <div className="mt-4 flex h-10 items-end gap-1.5" aria-hidden>
            {(recording ? Array.from({ length: 14 }) : Array.from({ length: 14 }).fill(0) as number[]).map((_, i) => (
              <span
                key={i}
                className={`w-1.5 origin-bottom rounded-full ${recording ? 'animate-waveform bg-teal-500' : 'bg-navy-100'}`}
                style={{
                  height: '2.2rem',
                  animationDelay: `${i * 0.08}s`,
                  animationDuration: '0.9s',
                }}
              />
            ))}
          </div>

          <p className="mt-3 text-sm font-medium text-navy-500">
            {recording
              ? `Recording… ${Math.floor(rec.elapsed / 60)}:${String(rec.elapsed % 60).padStart(2, '0')}`
              : paused
                ? 'Paused — resume when ready'
                : rec.state === 'unsupported'
                  ? 'Voice input unsupported here — type below instead'
                  : 'Tap the microphone and speak about your business'}
          </p>

          <div className="mt-4 flex flex-wrap justify-center gap-2">
            {recording ? (
              <button onClick={rec.stop} className="btn-secondary">
                <Square className="h-4 w-4" /> {t('studio.stop')}
              </button>
            ) : null}
            {fullTranscript ? (
              <button onClick={rec.reset} className="btn-ghost">
                <RotateCcw className="h-4 w-4" /> {t('common.retry')}
              </button>
            ) : null}
          </div>

          {rec.error ? (
            <div className="mt-4 w-full max-w-lg">
              <Alert kind="error" message={rec.error} />
            </div>
          ) : null}
        </div>

        {/* Transcript */}
        <div className="mt-8">
          <div className="flex items-center justify-between">
            <label className="label-text" htmlFor="transcript">{t('studio.transcript')}</label>
            <span className="text-xs text-navy-300">{fullTranscript.length} chars</span>
          </div>
          <textarea
            id="transcript"
            dir="auto"
            rows={5}
            className="input-field leading-relaxed"
            placeholder="Speak, or type here about your business — name, what you sell, prices, timings…"
            value={fullTranscript}
            onChange={(e) => rec.setTranscriptManual(e.target.value)}
          />
        </div>

        <div className="mt-6 flex justify-center">
          <button onClick={generate} disabled={!fullTranscript || aiBusy} className="btn-primary px-8 py-3 text-base">
            {aiBusy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
            {t('studio.generate')}
          </button>
        </div>

        {aiError ? <div className="mt-4"><Alert kind="error" message={aiError} /></div> : null}
        {saveError ? <div className="mt-4"><Alert kind="error" message={saveError} /></div> : null}
      </div>

      {/* AI result */}
      {aiResult ? (
        <div className="card mt-6 animate-fade-up p-6 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="flex items-center gap-2 text-xl font-extrabold text-navy-900">
              <Sparkles className="h-5 w-5 text-teal-600" /> Suggested profile
            </h2>
            <Badge tone={aiResult.engine === 'openai' ? 'teal' : 'amber'}>
              <Languages className="h-3.5 w-3.5" />
              {aiResult.engine === 'openai'
                ? 'AI-generated — review before approving'
                : 'Offline draft — connect an AI key for richer results'}
            </Badge>
          </div>

          {aiResult.follow_up_question ? (
            <div className="mt-4 rounded-xl bg-teal-50 px-4 py-3 text-sm text-teal-800" dir="auto">
              <strong>Assistant:</strong> {aiResult.follow_up_question}
            </div>
          ) : null}

          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            {(
              [
                ['Business name', aiResult.name],
                ['Category', aiResult.category],
                ['Description (English)', aiResult.description_en],
                ['Description (Telugu)', aiResult.description_te],
                ['Products', aiResult.products_text],
                ['Services', aiResult.services_text],
                ['Prices', aiResult.prices_text],
                ['Opening hours', aiResult.opening_hours],
                ['City', aiResult.city],
              ] as [string, string | undefined][]
            ).map(([label, value]) => (
              <div key={label} className={label.startsWith('Description') ? 'sm:col-span-2' : ''}>
                <label className="label-text">{label}</label>
                <textarea
                  className="input-field"
                  rows={label.startsWith('Description') ? 3 : 1}
                  dir={label.includes('Telugu') ? 'auto' : undefined}
                  value={value ?? ''}
                  onChange={(e) =>
                    setAiResult((prev) =>
                      prev
                        ? {
                            ...prev,
                            [label === 'Business name'
                              ? 'name'
                              : label === 'Category'
                                ? 'category'
                                : label === 'Description (English)'
                                  ? 'description_en'
                                  : label === 'Description (Telugu)'
                                    ? 'description_te'
                                    : label === 'Products'
                                      ? 'products_text'
                                      : label === 'Services'
                                        ? 'services_text'
                                        : label === 'Prices'
                                          ? 'prices_text'
                                          : label === 'Opening hours'
                                            ? 'opening_hours'
                                            : 'city']: e.target.value,
                          }
                        : prev
                    )
                  }
                />
              </div>
            ))}
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <button onClick={approve} disabled={aiBusy} className="btn-primary">
              <CheckCircle2 className="h-4 w-4" /> {t('studio.approve')} & save
            </button>
            <button onClick={generate} disabled={aiBusy} className="btn-secondary">
              <RotateCcw className="h-4 w-4" /> Regenerate
            </button>
            {saved ? (
              <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-leaf-600">
                <CheckCircle2 className="h-4 w-4" /> Saved to your business profile
              </span>
            ) : null}
          </div>

          {saved ? (
            <div className="mt-5 flex flex-wrap gap-3 border-t border-navy-100 pt-5">
              <button onClick={() => navigate({ name: 'catalogue' })} className="btn-secondary">
                Add catalogue items
              </button>
              <button onClick={() => navigate({ name: 'dashboard' })} className="btn-secondary">
                {t('nav.dashboard')}
              </button>
              {business ? (
                <button onClick={() => navigate({ name: 'publicProfile', slug: business.id })} className="btn-ghost">
                  {t('common.viewProfile')}
                </button>
              ) : null}
            </div>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
