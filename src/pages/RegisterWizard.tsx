import { useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, Mic, Square, Store, Wrench } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { useApp } from '@/lib/app-context';
import { slugify } from '@/lib/data';
import { BUSINESS_CATEGORIES, INDIAN_STATES, LANGUAGES, speechTag } from '@/lib/languages';
import { useVoiceRecorder } from '@/lib/useVoiceRecorder';
import { Alert, Field } from '@/components/ui';
import type { Route } from '@/App';
import type { AccountType } from '@/lib/types';

const DRAFT_KEY = 'll-reg-draft';

const STEPS = ['Account type', 'Owner', 'Business', 'Location', 'Review'] as const;

interface Draft {
  accountType: AccountType;
  fullName: string;
  email: string;
  phone: string;
  language: string;
  businessName: string;
  category: string;
  description: string;
  products: string;
  services: string;
  state: string;
  district: string;
  address: string;
  hours: string;
}

const emptyDraft: Draft = {
  accountType: 'vendor',
  fullName: '',
  email: '',
  phone: '',
  language: 'te',
  businessName: '',
  category: '',
  description: '',
  products: '',
  services: '',
  state: 'Andhra Pradesh',
  district: '',
  address: '',
  hours: '',
};

function loadDraft(): Draft 
{
  try {
    const raw = localStorage.getItem(DRAFT_KEY);
    if (!raw) return emptyDraft;
    const parsed = JSON.parse(raw) as Partial<Draft>;
    return { ...emptyDraft, ...parsed, accountType:
  parsed.accountType === 'user' ||
  parsed.accountType === 'service_provider'
    ? parsed.accountType
    : 'vendor',
  } 
}catch {
    return emptyDraft;
  }
}

export function RegisterWizard({ navigate }: { navigate: (r: Route) => void }) {
  const { refreshProfile } = useApp();
  const [step, setStep] = useState(0);
  const [draft, setDraft] = useState<Draft>(() => loadDraft());
  const [password, setPassword] = useState('');
  const [voiceTarget, setVoiceTarget] = useState<keyof Draft>('businessName');
  const [heard, setHeard] = useState('');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [busy, setBusy] = useState(false);
  const rec = useVoiceRecorder(speechTag(draft.language));

  useEffect(() => {
    rec.changeLang(speechTag(draft.language));
  }, [draft.language, rec]);

  useEffect(() => {
    const live = (rec.transcript + (rec.interim ? ` ${rec.interim}` : '')).trim();
    if (live) setHeard(live);
  }, [rec.transcript, rec.interim]);

  function patch(partial: Partial<Draft>) {
    setDraft((current) => ({ ...current, ...partial }));
  }

  function saveLater() {
    localStorage.setItem(DRAFT_KEY, JSON.stringify(draft));
    setNotice('Saved on this device. Your password is not stored. Sign in later with the same browser to continue.');
    setError('');
  }

  function applyHeard() {
    const value = heard.trim();
    if (!value) return;
    patch({ [voiceTarget]: value });
    setNotice(`Added to ${labelFor(voiceTarget)}. You can edit it in the form.`);
  }

  function validate(through: number): string {
    if (through >= 1) {
      if (draft.fullName.trim().length < 2) return 'Enter the owner name.';
      if (!/^\+?[0-9][0-9\s-]{8,16}$/.test(draft.phone.trim())) return 'Enter a phone number with at least 10 digits.';
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(draft.email.trim())) {
        return 'Email is required so you can sign in later. Supabase email sign-in cannot be created without it.';
      }
      if (password.length < 8) return 'Password must be at least 8 characters. It is not saved in “continue later”.';
    }
    if (through >= 2) {
      if (draft.businessName.trim().length < 2) return 'Enter the business name.';
      if (!draft.category) return 'Choose a business category.';
      if (draft.description.trim().length < 8) return 'Add a short description in your own words.';
      if (!draft.products.trim() && !draft.services.trim()) return 'Add at least one product or service you actually offer.';
    }
    if (through >= 3) {
      if (!draft.state) return 'Choose a state.';
      if (draft.district.trim().length < 2) return 'Enter the district.';
      if (draft.address.trim().length < 4) return 'Enter a business address or the place customers should come to.';
      if (draft.hours.trim().length < 3) return 'Enter operating hours, for example 7am to 11am.';
    }
    return '';
  }

  function next() {
  const problem = validate(step);
  setError(problem);
  setNotice('');

  if (problem) return;

  localStorage.setItem(DRAFT_KEY, JSON.stringify(draft));

  setStep((current) => {
    if (draft.accountType === 'user' && current === 1) return 4;
    return Math.min(current + 1, STEPS.length - 1);
  });
}

    async function submit() {
    const problem = validate(draft.accountType === 'user' ? 1 : 3);
    if (problem) {
      setError(problem);
      return;
    }

    setBusy(true);
    setError('');
    setNotice('');

    try {
      const { data, error: signError } = await supabase.auth.signUp({
        email: draft.email.trim(),
        password,
        options: {
          data: {
            full_name: draft.fullName.trim(),
            phone: draft.phone.trim(),
            location:
              draft.accountType === 'user'
                ? ''
                : `${draft.district.trim()}, ${draft.state}`,
            preferred_language: draft.language,
            account_type: draft.accountType,
          },
        },
      });

      if (signError) throw new Error(signError.message);
      if (!data.user) throw new Error('Account was not created.');

      if (!data.session) {
        localStorage.setItem(DRAFT_KEY, JSON.stringify(draft));
        setNotice(
          'Account created, but email confirmation is required. Check your inbox, then sign in. This draft stays on this device and does not include your password.'
        );
        return;
      }

      const slug =
        draft.accountType === 'user' ? null : slugify(draft.businessName);

      const { error: profileError } = await supabase.from('profiles').upsert({
        user_id: data.user.id,
        full_name: draft.fullName.trim(),
        email: draft.email.trim(),
        phone: draft.phone.trim(),
        location:
          draft.accountType === 'user'
            ? ''
            : `${draft.district.trim()}, ${draft.state}`,
        preferred_language: draft.language,
        account_type: draft.accountType,
        slug,
      });

      if (profileError) throw new Error(profileError.message);

      if (draft.accountType !== 'user') {
        const descriptionPatch =
          draft.language === 'te'
            ? {
                description_te: draft.description.trim(),
                description_en: '',
              }
            : {
                description_en: draft.description.trim(),
                description_te: '',
              };

        const { error: businessError } = await supabase
          .from('businesses')
          .insert({
            user_id: data.user.id,
            name: draft.businessName.trim(),
            category: draft.category,
            ...descriptionPatch,
            products_text: draft.products.trim(),
            services_text: draft.services.trim(),
            opening_hours: draft.hours.trim(),
            address: `${draft.address.trim()}, ${draft.district.trim()}, ${draft.state}`,
            city: draft.district.trim(),
            phone: draft.phone.trim(),
            whatsapp: draft.phone.trim(),
          });

        if (businessError) throw new Error(businessError.message);
      }

      localStorage.removeItem(DRAFT_KEY);
      await refreshProfile();

      navigate(
        draft.accountType === 'user'
          ? { name: 'dashboard' }
          : { name: 'studio' }
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Registration failed.');
    } finally {
      setBusy(false);
    }
  }
  const recording = rec.state === 'recording';
  const prompt = PROMPTS[step];

  return (
    <div className="mx-auto max-w-3xl animate-fade-up px-4 py-10 sm:px-6">
      <p className="text-sm font-semibold text-teal-700">Smart business registration</p>
      <h1 className="mt-2 text-3xl font-extrabold text-navy-900">Build your digital identity</h1>
      <p className="mt-2 text-sm leading-relaxed text-navy-500">
        Speak or type. Speech recognition uses this browser (Chrome and Edge work best for Telugu, Hindi and English).
        Automatic language detection is not claimed here — choose the language you will speak.
      </p>

      <ol className={`mt-6 grid gap-2 ${draft.accountType === 'user' ? 'grid-cols-3' : 'grid-cols-5'}`}>
  {(draft.accountType === 'user'
    ? [{ label: 'Account type', index: 0 }, { label: 'Account details', index: 1 }, { label: 'Review', index: 4 }]
    : STEPS.map((label, index) => ({ label, index }))
  ).map(({ label, index }, position) => (
    <li key={label}>
      <button
        type="button"
        onClick={() => {
          if (index < step) setStep(index);
        }}
        className={`w-full rounded-xl px-2 py-2 text-center text-[11px] font-bold sm:text-xs ${
          index === step
            ? 'bg-teal-600 text-white'
            : index < step
              ? 'bg-teal-50 text-teal-800'
              : 'bg-navy-50 text-navy-400'
        }`}
      >
        {position + 1}. {label}
      </button>
    </li>
  ))}
</ol>

      <div className="card mt-6 p-6 sm:p-8">
        <p className="rounded-xl bg-teal-50 px-4 py-3 text-sm text-teal-900">{prompt}</p>

        {step > 0 && step < 4 ? (
          <div className="mt-5 rounded-xl border border-navy-100 p-4">
            <div className="flex flex-wrap items-end gap-3">
              <div className="min-w-[12rem] flex-1">
                <label className="label-text" htmlFor="voice-target">Put speech into</label>
                <select
                  id="voice-target"
                  className="input-field"
                  value={voiceTarget}
                  onChange={(e) => setVoiceTarget(e.target.value as keyof Draft)}
                >
                  {VOICE_FIELDS.map((field) => (
                    <option key={field} value={field}>{labelFor(field)}</option>
                  ))}
                </select>
              </div>
              <button type="button" className="btn-secondary" onClick={() => (recording ? rec.stop() : rec.start())}>
                {recording ? <Square className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
                {recording ? 'Stop' : 'Speak'}
              </button>
              <button type="button" className="btn-primary" onClick={applyHeard} disabled={!heard.trim()}>
                Use this answer
              </button>
            </div>
            <label className="label-text mt-3" htmlFor="heard">Transcription — edit before using it</label>
            <textarea
              id="heard"
              rows={3}
              dir="auto"
              className="input-field"
              value={heard}
              onChange={(e) => {
                setHeard(e.target.value);
                rec.setTranscriptManual(e.target.value);
              }}
            />
            {rec.state === 'unsupported' ? (
              <p className="mt-2 text-xs text-navy-500">This browser has no speech recognition. Type your answers below.</p>
            ) : null}
            {rec.error ? <div className="mt-2"><Alert kind="error" message={rec.error} /></div> : null}
          </div>
        ) : null}

        <div className="mt-6 space-y-4">
          {step === 0 ? (
            <div className="grid gap-3 sm:grid-cols-2">
              {(
                [
                  { key: 'user' as const, icon: Store, title: 'Regular User', hint: 'Discover local businesses and services' },
                  { key: 'vendor' as const, icon: Store, title: 'Street Vendor', hint: 'Stalls, carts and small shops' },
                  { key: 'service_provider' as const, icon: Wrench, title: 'Local Service Provider', hint: 'Repairs, tailoring, tuition, home services' },
                ]
              ).map((option) => (
                <button
                  type="button"
                  key={option.key}
                  onClick={() => patch({ accountType: option.key })}
                  className={`rounded-xl border-2 p-4 text-left ${
                    draft.accountType === option.key ? 'border-teal-500 bg-teal-50' : 'border-navy-100'
                  }`}
                  aria-pressed={draft.accountType === option.key}
                >
                  <option.icon className="h-5 w-5 text-teal-700" />
                  <p className="mt-2 font-bold text-navy-900">{option.title}</p>
                  <p className="text-xs text-navy-500">{option.hint}</p>
                </button>
              ))}
            </div>
          ) : null}

          {step === 1 ? (
            <>
              <Field label="Owner name" value={draft.fullName} onChange={(v) => patch({ fullName: v })} required />
              <Field label="Phone number" value={draft.phone} onChange={(v) => patch({ phone: v })} type="tel" required />
              <Field label="Email (required to sign in)" value={draft.email} onChange={(v) => patch({ email: v })} type="email" required />
              <Field label="Password" value={password} onChange={setPassword} type="password" required />
              <div>
                <label className="label-text" htmlFor="pref-lang">Preferred language</label>
                <select id="pref-lang" className="input-field" value={draft.language} onChange={(e) => patch({ language: e.target.value })}>
                  {LANGUAGES.map((language) => (
                    <option key={language.code} value={language.code}>
                      {language.native} / {language.label}
                      {language.translate ? '' : ' (speech in Chrome/Edge; written translation not offered)'}
                    </option>
                  ))}
                </select>
              </div>
            </>
          ) : null}

          {step === 2 ? (
            <>
              <Field label="Business name" value={draft.businessName} onChange={(v) => patch({ businessName: v })} required />
              <div>
                <label className="label-text" htmlFor="category">Business category</label>
                <select id="category" className="input-field" value={draft.category} onChange={(e) => patch({ category: e.target.value })}>
                  <option value="">Choose one</option>
                  {BUSINESS_CATEGORIES.map((category) => (
                    <option key={category} value={category}>{category}</option>
                  ))}
                </select>
              </div>
              <label className="label-text" htmlFor="description">Business description</label>
              <textarea id="description" rows={4} dir="auto" className="input-field" value={draft.description} onChange={(e) => patch({ description: e.target.value })} />
              <label className="label-text" htmlFor="products">Products</label>
              <textarea id="products" rows={2} dir="auto" className="input-field" value={draft.products} onChange={(e) => patch({ products: e.target.value })} placeholder="Only items you sell" />
              <label className="label-text" htmlFor="services">Services</label>
              <textarea id="services" rows={2} dir="auto" className="input-field" value={draft.services} onChange={(e) => patch({ services: e.target.value })} placeholder="Only services you provide" />
            </>
          ) : null}

          {step === 3 ? (
            <>
              <div>
                <label className="label-text" htmlFor="state">State</label>
                <select id="state" className="input-field" value={draft.state} onChange={(e) => patch({ state: e.target.value })}>
                  {INDIAN_STATES.map((state) => (
                    <option key={state} value={state}>{state}</option>
                  ))}
                </select>
              </div>
              <Field label="District" value={draft.district} onChange={(v) => patch({ district: v })} required />
              <label className="label-text" htmlFor="address">Business address or location</label>
              <textarea id="address" rows={2} dir="auto" className="input-field" value={draft.address} onChange={(e) => patch({ address: e.target.value })} />
              <Field label="Operating hours" value={draft.hours} onChange={(v) => patch({ hours: v })} placeholder="7:00 am to 11:00 am" required />
            </>
          ) : null}

          {step === 4 ? (
            <dl className="grid gap-3 text-sm sm:grid-cols-2">
              {reviewRows(draft).map(([label, value]) => (
                <div key={label} className="rounded-xl bg-navy-50 px-3 py-2">
                  <dt className="text-xs font-semibold text-navy-400">{label}</dt>
                  <dd className="mt-1 text-navy-900" dir="auto">{value || '—'}</dd>
                </div>
              ))}
            </dl>
          ) : null}
        </div>

        {error ? <div className="mt-4"><Alert kind="error" message={error} /></div> : null}
        {notice ? <div className="mt-4"><Alert kind="success" message={notice} /></div> : null}

        <div className="mt-6 flex flex-wrap gap-2">
          {step > 0 ? (
            <button type="button" className="btn-secondary" onClick={() =>
  setStep((current) =>
    draft.accountType === 'user' && current === 4 ? 1 : current - 1
  )
}>
              <ArrowLeft className="h-4 w-4" /> Back
            </button>
          ) : null}
          {step < 4 ? (
            <button type="button" className="btn-primary" onClick={next}>
              Continue <ArrowRight className="h-4 w-4" />
            </button>
          ) : (
            <button type="button" className="btn-primary" disabled={busy} onClick={submit}>
              {busy ? 'Saving…' : 'Submit registration'}
            </button>
          )}
          <button type="button" className="btn-ghost" onClick={saveLater}>Save and continue later</button>
          <button type="button" className="btn-ghost" onClick={() => navigate({ name: 'login' })}>Already registered? Sign in</button>
        </div>
      </div>
    </div>
  );
}

const PROMPTS = [
  'Are you a street vendor or a local service provider?',
  'What is your name, phone number, and the email you will use to sign in?',
  'What is your business called, and what do you sell or do?',
  'Where do customers find you, and when are you open?',
  'Check every detail. Nothing is published until you publish from the dashboard.',
];

const VOICE_FIELDS: (keyof Draft)[] = [
  'fullName',
  'businessName',
  'category',
  'description',
  'products',
  'services',
  'phone',
  'district',
  'address',
  'hours',
];

function labelFor(field: keyof Draft): string {
  const labels: Record<string, string> = {
    fullName: 'Owner name',
    businessName: 'Business name',
    category: 'Category',
    description: 'Description',
    products: 'Products',
    services: 'Services',
    phone: 'Phone',
    district: 'District',
    address: 'Address',
    hours: 'Hours',
  };
  return labels[field] ?? field;
}

function reviewRows(draft: Draft): [string, string][] {
  const common: [string, string][] = [
    [
      'Type',
      draft.accountType === 'user'
        ? 'Regular User'
        : draft.accountType === 'vendor'
          ? 'Street vendor'
          : 'Local service provider',
    ],
    ['Name', draft.fullName],
    ['Phone', draft.phone],
    ['Email', draft.email],
    ['Language', draft.language],
  ];

  if (draft.accountType === 'user') return common;

  return [
    ...common,
    ['Business', draft.businessName],
    ['Category', draft.category],
    ['Description', draft.description],
    ['Products', draft.products],
    ['Services', draft.services],
    ['State', draft.state],
    ['District', draft.district],
    ['Address', draft.address],
    ['Hours', draft.hours],
  ];
}
