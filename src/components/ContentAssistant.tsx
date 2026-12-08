import { useState } from 'react';
import { CheckCircle2, Loader2, Sparkles } from 'lucide-react';
import { composeContent } from '@/lib/assistant-api';
import { supabase } from '@/lib/supabase';
import { useApp } from '@/lib/app-context';
import { Alert } from '@/components/ui';
import type { Business } from '@/lib/types';
import type { Route } from '@/App';

const KINDS = [
  { id: 'intro', label: 'Business introduction' },
  { id: 'promo', label: 'Promotional text' },
  { id: 'whatsapp', label: 'WhatsApp message' },
  { id: 'social', label: 'Social description' },
] as const;

export function ContentAssistant({
  business,
  onSaved,
  navigate,
}: {
  business: Business;
  onSaved: (b: Business) => void;
  navigate: (r: Route) => void;
}) {
  const { profile, uiLang } = useApp();
  const [kind, setKind] = useState<(typeof KINDS)[number]['id']>('intro');
  const [extra, setExtra] = useState('');
  const [draft, setDraft] = useState('');
  const [engine, setEngine] = useState('');
  const [missing, setMissing] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [saved, setSaved] = useState('');

  async function generate() {
    setBusy(true);
    setError('');
    setSaved('');
    try {
      const result = await composeContent({
        kind,
        language: uiLang,
        facts: {
          name: business.name,
          category: business.category,
          description: business.description_en || business.description_te,
          products: business.products_text,
          services: business.services_text,
          hours: business.opening_hours,
          city: [business.city, business.address].filter(Boolean).join(', '),
          phone: business.phone,
          extra,
        },
      });
      setDraft(result.text);
      setMissing(result.missing);
      setEngine(result.engine === 'openai' ? 'OpenAI — review before use' : 'Built from your saved facts only');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not draft content.');
    } finally {
      setBusy(false);
    }
  }

  async function approve(publishDescription: boolean) {
    if (!draft.trim() || !profile?.user_id) return;
    setBusy(true);
    setError('');
    try {
      const { error: sessionError } = await supabase.from('sessions').insert({
        user_id: profile.user_id,
        business_id: business.id,
        transcript: extra || business.name,
        detected_language: uiLang,
        ai_output: { kind: 'content', contentKind: kind, text: draft },
        status: 'approved',
      });
      if (sessionError) throw sessionError;
      if (publishDescription && kind === 'intro') {
        const patch = uiLang === 'te' ? { description_te: draft } : { description_en: draft };
        const { data, error: updateError } = await supabase
          .from('businesses')
          .update(patch)
          .eq('id', business.id)
          .select()
          .single();
        if (updateError) throw updateError;
        onSaved(data as Business);
        setSaved('Approved and saved as your public description.');
      } else {
        setSaved('Approved and saved in your content history. It is not on the public page until you use it as the description.');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Save failed.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="card mt-6 p-6 sm:p-8">
      <h2 className="flex items-center gap-2 text-xl font-extrabold text-navy-900">
        <Sparkles className="h-5 w-5 text-teal-600" /> Content assistant
      </h2>
      <p className="mt-1 text-sm text-navy-500">
        Drafts use your saved business fields and anything you add below. Empty prices, awards and addresses are left out.
      </p>
      <div className="mt-4 flex flex-wrap gap-2">
        {KINDS.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setKind(item.id)}
            className={`rounded-full px-3 py-1.5 text-xs font-bold ${kind === item.id ? 'bg-teal-600 text-white' : 'bg-navy-50 text-navy-600'}`}
          >
            {item.label}
          </button>
        ))}
      </div>
      <label className="label-text mt-4">Extra facts you want included</label>
      <textarea
        rows={3}
        dir="auto"
        className="input-field"
        value={extra}
        onChange={(e) => setExtra(e.target.value)}
        placeholder="Optional. Example: I sell tomatoes and spinach. Do not add prices here unless they are real."
      />
      <button type="button" className="btn-primary mt-4" disabled={busy} onClick={generate}>
        {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
        Generate
      </button>
      {missing.length ? (
        <p className="mt-3 text-sm text-amber-700">Still missing: {missing.join(', ')}. Those details were not guessed.</p>
      ) : null}
      {error ? <div className="mt-3"><Alert kind="error" message={error} /></div> : null}
      {draft ? (
        <div className="mt-4">
          <div className="mb-1 flex items-center justify-between">
            <label className="label-text">Preview — edit before approving</label>
            <span className="text-xs text-navy-400">{engine}</span>
          </div>
          <textarea rows={5} dir="auto" className="input-field" value={draft} onChange={(e) => setDraft(e.target.value)} />
          <div className="mt-3 flex flex-wrap gap-2">
            <button type="button" className="btn-primary" disabled={busy} onClick={() => approve(false)}>
              <CheckCircle2 className="h-4 w-4" /> Approve
            </button>
            {kind === 'intro' ? (
              <button type="button" className="btn-secondary" disabled={busy} onClick={() => approve(true)}>
                Use as public description
              </button>
            ) : null}
            <button type="button" className="btn-secondary" onClick={() => navigator.clipboard.writeText(draft)}>
              Copy
            </button>
            <button type="button" className="btn-ghost" onClick={() => navigate({ name: 'catalogue' })}>
              Edit catalogue
            </button>
          </div>
          {saved ? <p className="mt-3 text-sm font-semibold text-leaf-700">{saved}</p> : null}
        </div>
      ) : null}
    </section>
  );
}
