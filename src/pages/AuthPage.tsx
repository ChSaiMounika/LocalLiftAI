import { useEffect, useState, type FormEvent } from 'react';
import { Mic, Store, Wrench, ArrowRight } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { useApp } from '@/lib/app-context';
import { slugify } from '@/lib/data';
import { Alert, Field } from '@/components/ui';
import type { Route } from '@/App';
import type { AccountType } from '@/lib/types';
import { RegisterWizard } from '@/pages/RegisterWizard';

const HOME_ROUTE = { name: 'home' } as Route;

const LANG_OPTIONS = [
  { code: 'te', label: 'తెలుగు / Telugu' },
  { code: 'hi', label: 'हिन्दी / Hindi' },
  { code: 'ta', label: 'தமிழ் / Tamil' },
  { code: 'kn', label: 'ಕನ್ನಡ / Kannada' },
  { code: 'ml', label: 'മലയാളം / Malayalam' },
  { code: 'bn', label: 'বাংলা / Bengali' },
  { code: 'mr', label: 'मराठी / Marathi' },
  { code: 'gu', label: 'ગુજરાતી / Gujarati' },
  { code: 'pa', label: 'ਪੰਜਾਬੀ / Punjabi' },
  { code: 'or', label: 'ଓଡ଼ିଆ / Odia' },
  { code: 'ur', label: 'اردو / Urdu' },
  { code: 'as', label: 'অসমীয়া / Assamese' },
  { code: 'en', label: 'English' },
];

type AuthProps = {
  mode: 'login' | 'register';
  navigate: (r: Route) => void;
};

function AuthForm({ mode, navigate }: AuthProps) {
  const { t, user, loading, refreshProfile } = useApp();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [location, setLocation] = useState('');
  const [language, setLanguage] = useState('te');
  const [password, setPassword] = useState('');
  const [accountType, setAccountType] = useState<AccountType>('vendor');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!loading && user) {
      navigate(HOME_ROUTE);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loading, user]);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError('');
    setNotice('');
    setBusy(true);

    try {
      if (mode === 'login') {
        const { error: signInError } = await supabase.auth.signInWithPassword({
          email,
          password,
        });
        if (signInError) throw new Error(signInError.message);

        await refreshProfile();
        navigate(HOME_ROUTE);
      } else {
        if (password.length < 8) {
          throw new Error('Password must be at least 8 characters.');
        }
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
          throw new Error('Enter a valid email address.');
        }

        const { data, error: signUpError } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: {
              full_name: fullName,
              phone,
              location,
              preferred_language: language,
              account_type: accountType,
            },
          },
        });
        if (signUpError) throw new Error(signUpError.message);

        if (!data.session || !data.user) {
          setNotice('Account created. Please check your email to confirm it, then sign in.');
          return;
        }

        const slug = slugify(fullName || 'vendor');

        const { error: profileError } = await supabase.from('profiles').upsert({
          user_id: data.user.id,
          full_name: fullName,
          email,
          phone,
          location,
          preferred_language: language,
          account_type: accountType,
          slug,
        });
        if (profileError) throw new Error(profileError.message);

        const { error: businessError } = await supabase.from('businesses').insert({
          user_id: data.user.id,
          name: fullName ? `${fullName}'s Business` : 'My Business',
          phone,
          whatsapp: phone,
          city: location,
        });
        if (businessError) throw new Error(businessError.message);

        await refreshProfile();
        navigate(HOME_ROUTE);
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Something went wrong. Please try again.'
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mx-auto flex max-w-6xl animate-fade-up items-center justify-center px-4 py-12 sm:px-6">
      <div className="grid w-full overflow-hidden rounded-3xl border border-navy-100 shadow-card lg:grid-cols-2">
        <div className="relative hidden flex-col justify-between bg-navy-900 p-10 lg:flex">
          <div
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                'radial-gradient(60% 50% at 30% 100%, rgba(39,158,159,0.45) 0%, rgba(17,26,42,0) 70%)',
            }}
          />
          <div className="relative">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-teal-500 text-white">
              <Mic className="h-6 w-6" />
            </span>
            <h2 className="mt-6 font-display text-3xl font-extrabold leading-tight text-white">
              Your voice is your website.
            </h2>
            <p className="mt-4 max-w-sm leading-[150%] text-navy-200">
              Speak about your business in any language. LocalLift AI builds your profile,
              catalogue, QR code and analytics — no typing required.
            </p>
          </div>
          <ul className="relative space-y-3 text-sm text-navy-200">
            {[
              'Multilingual voice transcription',
              'AI-drafted profiles you approve',
              'Real QR codes and analytics',
            ].map((item) => (
              <li key={item} className="flex items-center gap-2">
                <ArrowRight className="h-4 w-4 text-teal-400" /> {item}
              </li>
            ))}
          </ul>
        </div>

        <div className="bg-white p-8 sm:p-10">
          <h1 className="text-2xl font-extrabold text-navy-900">
            {mode === 'login' ? t('auth.loginTitle') : t('auth.registerTitle')}
          </h1>
          <p className="mt-1.5 text-sm text-navy-500">
            {mode === 'login' ? t('auth.loginSubtitle') : t('auth.registerSubtitle')}
          </p>

          <form onSubmit={handleSubmit} className="mt-7 space-y-4">
            {mode === 'register' ? (
              <>
                <Field
                  label={t('auth.fullName')}
                  value={fullName}
                  onChange={setFullName}
                  placeholder="Lakshmi K"
                  required
                />
                <Field
                  label={t('auth.phone')}
                  value={phone}
                  onChange={setPhone}
                  placeholder="+91 98765 43210"
                  type="tel"
                />
                <Field
                  label={t('auth.location')}
                  value={location}
                  onChange={setLocation}
                  placeholder="Vijayawada"
                />
                <div>
                  <label className="label-text">{t('auth.language')}</label>
                  <select
                    className="input-field"
                    value={language}
                    onChange={(e) => setLanguage(e.target.value)}
                  >
                    {LANG_OPTIONS.map((o) => (
                      <option key={o.code} value={o.code}>
                        {o.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <span className="label-text">{t('auth.accountType')}</span>
                  <div className="grid grid-cols-2 gap-3">
                    {[
                      {
                        key: 'vendor' as AccountType,
                        icon: Store,
                        label: t('auth.vendor'),
                        hint: t('auth.vendorHint'),
                      },
                      {
                        key: 'service_provider' as AccountType,
                        icon: Wrench,
                        label: t('auth.service'),
                        hint: t('auth.serviceHint'),
                      },
                    ].map((opt) => (
                      <button
                        type="button"
                        key={opt.key}
                        onClick={() => setAccountType(opt.key)}
                        className={`rounded-xl border-2 p-3 text-left transition-all ${
                          accountType === opt.key
                            ? 'border-teal-500 bg-teal-50 shadow-soft'
                            : 'border-navy-100 bg-white hover:border-navy-200'
                        }`}
                        aria-pressed={accountType === opt.key}
                      >
                        <opt.icon
                          className={`h-5 w-5 ${
                            accountType === opt.key ? 'text-teal-600' : 'text-navy-400'
                          }`}
                        />
                        <p className="mt-2 text-sm font-bold text-navy-900">{opt.label}</p>
                        <p className="mt-0.5 text-xs leading-snug text-navy-400">{opt.hint}</p>
                      </button>
                    ))}
                  </div>
                </div>
              </>
            ) : null}

            <Field
              label={t('auth.email')}
              value={email}
              onChange={setEmail}
              placeholder="you@example.com"
              type="email"
              required
            />
            <Field
              label={t('auth.password')}
              value={password}
              onChange={setPassword}
              placeholder="••••••••"
              type="password"
              required
            />

            {error ? <Alert kind="error" message={error} /> : null}
            {notice ? <Alert kind="success" message={notice} /> : null}

            <button type="submit" disabled={busy} className="btn-primary w-full py-3">
              {busy
                ? 'Please wait…'
                : mode === 'login'
                  ? t('auth.signIn')
                  : t('auth.createAccount')}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-navy-500">
            {mode === 'login' ? t('auth.noAccount') : t('auth.haveAccount')}{' '}
            <button
              onClick={() => navigate({ name: mode === 'login' ? 'register' : 'login' })}
              className="font-semibold text-teal-600 hover:text-teal-700"
            >
              {mode === 'login' ? t('auth.createAccount') : t('auth.signIn')}
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}

export function AuthPage({ mode, navigate }: AuthProps) {
  if (mode === 'register') {
    return <RegisterWizard navigate={navigate} />;
  }
  return <AuthForm mode={mode} navigate={navigate} />;
}
