import { useEffect, useState } from 'react';
import {
  Mic,
  Languages,
  QrCode,
  BarChart3,
  FileDown,
  ArrowRight,
  Store,
  Sparkles,
  Phone,
  Globe,
  CheckCircle2,
} from 'lucide-react';
import { LANGUAGES } from '@/lib/languages';
import { supabase } from '@/lib/supabase';
import { useApp } from '@/lib/app-context';
import type { Route } from '@/App';
import type { Business } from '@/lib/types';

const FEATURES = [
  {
    icon: Mic,
    title: 'Voice-first registration',
    body: 'Speak naturally in a supported language. Speech recognition turns your words into text that you can review and edit.',
  },
  {
    icon: Sparkles,
    title: 'Conversational AI assistant',
    body: 'The assistant asks about your name, products, prices and hours, then drafts a professional description for you to review.',
  },
  {
    icon: Globe,
    title: 'Multilingual tools',
    body: 'Use available interface, speech and translation options. Language support depends on the selected tool and service.',
  },
  {
    icon: QrCode,
    title: 'QR code identity',
    body: 'Create a scannable QR code that opens your public business profile. Download it and display it at your stall.',
  },
  {
    icon: BarChart3,
    title: 'Business analytics',
    body: 'Track profile views, QR scans and contact clicks. Demo activity is clearly labelled as demonstration data.',
  },
  {
    icon: FileDown,
    title: 'PDF business profile',
    body: 'Download a business profile with your details, catalogue and QR code to share with customers.',
  },
];

const BENEFITS = [
  {
    icon: Globe,
    title: 'Help customers find you',
    body: 'Share your public profile through a QR code or link so customers can view your business details.',
  },
  {
    icon: Languages,
    title: 'Communicate across languages',
    body: 'Use the language options supported by the app and its speech or translation services.',
  },
  {
    icon: Phone,
    title: 'Make it easier to contact you',
    body: 'Let customers use the call or WhatsApp options connected to the contact details you provide.',
  },
];

export function Landing({ navigate }: { navigate: (r: Route) => void }) {
  const { t } = useApp();
  const [demos, setDemos] = useState<Business[]>([]);

  useEffect(() => {
    let isMounted = true;

    const loadDemos = async () => {
      const { data } = await supabase
        .from('businesses')
        .select('*')
        .eq('is_demo', true)
        .eq('is_published', true)
        .limit(4);

      if (isMounted) {
        setDemos((data as Business[]) ?? []);
      }
    };

    loadDemos();

    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <div className="animate-fade-up">
      {/* Hero */}
      <section className="relative overflow-hidden">
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(60% 60% at 80% 10%, rgba(67,186,186,0.14) 0%, rgba(255,255,255,0) 60%), radial-gradient(50% 50% at 10% 90%, rgba(100,189,113,0.12) 0%, rgba(255,255,255,0) 60%)',
          }}
        />

        <div className="relative mx-auto max-w-7xl px-4 pb-20 pt-16 sm:px-6 sm:pt-24 lg:px-8">
          <div className="grid items-center gap-12 lg:grid-cols-2">
            <div>
              <span className="badge border border-teal-200 bg-teal-50 text-teal-700">
                <Mic className="h-3.5 w-3.5" />
                {t('hero.badge')}
              </span>

              <h1 className="mt-5 text-4xl font-extrabold leading-[120%] text-navy-900 sm:text-5xl lg:text-6xl">
                {t('hero.title1')}
                <br />
                <span className="text-teal-600">{t('hero.title2')}</span>
              </h1>

              <p className="mt-5 max-w-xl text-base leading-[150%] text-navy-600 sm:text-lg">
                {t('hero.subtitle')}
              </p>

              <div className="mt-8 flex flex-wrap gap-3">
                <button
                  onClick={() => navigate({ name: 'register' })}
                  className="btn-primary px-6 py-3 text-base"
                >
                  {t('hero.cta')}
                  <ArrowRight className="h-4 w-4" />
                </button>

                <button
                  onClick={() => navigate({ name: 'demos' })}
                  className="btn-secondary px-6 py-3 text-base"
                >
                  {t('hero.cta2')}
                </button>
              </div>

              <div className="mt-10 grid max-w-md grid-cols-3 gap-6">
                {[
                  ['13', t('hero.stat1')],
                  ['Voice + text', t('hero.stat2')],
                  ['You approve', t('hero.stat3')],
                ].map(([num, label]) => (
                  <div key={label}>
                    <p className="font-display text-2xl font-extrabold text-navy-900">
                      {num}
                    </p>
                    <p className="mt-1 text-xs font-medium leading-snug text-navy-400">
                      {label}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Voice mock */}
            <div className="relative hidden lg:block">
              <div className="card mx-auto max-w-md p-8">
                <div className="flex flex-col items-center">
                  <div className="relative flex h-24 w-24 items-center justify-center">
                    <span className="absolute h-24 w-24 animate-pulse-ring rounded-full bg-teal-400/40" />
                    <span className="relative flex h-20 w-20 items-center justify-center rounded-full bg-teal-600 text-white shadow-lift">
                      <Mic className="h-9 w-9" />
                    </span>
                  </div>

                  <div
                    className="mt-6 flex h-10 items-end gap-1.5"
                    aria-hidden="true"
                  >
                    {[0.9, 0.5, 1.1, 0.7, 1.3, 0.6, 1, 0.8, 1.2, 0.5, 0.9, 0.7].map(
                      (duration, index) => (
                        <span
                          key={index}
                          className="w-1.5 origin-bottom animate-waveform rounded-full bg-teal-400"
                          style={{
                            height: '2.5rem',
                            animationDelay: `${index * 0.09}s`,
                            animationDuration: `${duration}s`,
                          }}
                        />
                      ),
                    )}
                  </div>

                  <p
                    className="mt-6 rounded-xl bg-navy-50 px-4 py-3 text-sm leading-relaxed text-navy-700"
                    dir="auto"
                  >
                    "నా పేరు శ్రీలక్ష్మి. నేను ఇడ్లీ, దోస మరియు పూరి తయారు చేస్తాను…"
                  </p>

                  <span className="mt-3 badge bg-leaf-50 text-leaf-700">
                    <Languages className="h-3.5 w-3.5" />
                    Telugu detected → English ready
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="border-t border-navy-100 bg-navy-50/50 py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h2 className="text-center text-3xl font-extrabold text-navy-900 sm:text-4xl">
            {t('features.title')}
          </h2>

          <p className="mx-auto mt-3 max-w-2xl text-center text-navy-500">
            {t('features.subtitle')}
          </p>

          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map((feature) => (
              <div
                key={feature.title}
                className="card group p-6 transition-all duration-300 hover:-translate-y-1 hover:shadow-card"
              >
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-teal-50 text-teal-600 transition-colors group-hover:bg-teal-600 group-hover:text-white">
                  <feature.icon className="h-5 w-5" />
                </span>

                <h3 className="mt-4 text-lg font-bold text-navy-900">
                  {feature.title}
                </h3>

                <p className="mt-2 text-sm leading-[150%] text-navy-500">
                  {feature.body}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Demo businesses */}
      {demos.length > 0 && (
        <section className="py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <h2 className="text-center text-3xl font-extrabold text-navy-900">
              {t('demo.title')}
            </h2>

            <p className="mx-auto mt-3 max-w-2xl text-center text-navy-500">
              {t('demo.subtitle')}
            </p>

            <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {demos.map((demo) => (
                <button
                  key={demo.id}
                  onClick={() =>
                    navigate({ name: 'publicProfile', slug: demo.id })
                  }
                  className="card group overflow-hidden text-left transition-all duration-300 hover:-translate-y-1 hover:shadow-card"
                >
                  <div className="flex h-28 items-center justify-center bg-gradient-to-br from-teal-50 to-leaf-50">
                    {demo.photo_url ? (
                      <img
                        src={demo.photo_url}
                        alt={demo.name}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <Store className="h-10 w-10 text-teal-400" />
                    )}
                  </div>

                  <div className="p-4">
                    <span className="badge bg-amber-50 text-amber-700">
                      {t('common.demoData')}
                    </span>

                    <h3 className="mt-2 font-bold text-navy-900">
                      {demo.name}
                    </h3>

                    <p className="text-sm text-navy-400">{demo.category}</p>

                    <span className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-teal-600">
                      {t('common.viewProfile')}
                      <ArrowRight className="h-3.5 w-3.5" />
                    </span>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* How it works */}
      <section className="border-t border-navy-100 py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h2 className="text-center text-3xl font-extrabold text-navy-900">
            How it works
          </h2>

          <ol className="mt-10 grid gap-6 md:grid-cols-4">
            {[
              [
                '1',
                'Get started',
                'Choose street vendor or local service provider and create your sign-in.',
              ],
              [
                '2',
                'Speak or type',
                'Add your real name, products, hours and location. Edit the transcription.',
              ],
              [
                '3',
                'Review in AI Studio',
                'Review the description created from your details, then add catalogue photos.',
              ],
              [
                '4',
                'Publish',
                'Share your public link and QR code. Contact clicks and scans can appear in your dashboard.',
              ],
            ].map(([number, title, body]) => (
              <li key={number} className="card p-5">
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-teal-600 text-sm font-bold text-white">
                  {number}
                </span>

                <h3 className="mt-4 font-bold text-navy-900">{title}</h3>

                <p className="mt-2 text-sm leading-relaxed text-navy-500">
                  {body}
                </p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Benefits */}
      <section className="bg-navy-50/60 py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h2 className="text-center text-3xl font-extrabold text-navy-900">
            Benefits for local entrepreneurs
          </h2>

          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {BENEFITS.map((benefit) => (
              <article key={benefit.title} className="card p-6">
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-teal-50 text-teal-600">
                  <benefit.icon className="h-5 w-5" />
                </span>

                <h3 className="mt-4 font-bold text-navy-900">
                  {benefit.title}
                </h3>

                <p className="mt-2 text-sm leading-relaxed text-navy-500">
                  {benefit.body}
                </p>
              </article>
            ))}
          </div>

          <ul className="mx-auto mt-8 grid max-w-4xl gap-4 sm:grid-cols-2">
            {[
              'A public page customers can open from a QR code or link.',
              'Call and WhatsApp options using the contact details you provide.',
              'A catalogue of products and services with prices and photos.',
              'A PDF and printable QR code to keep at your stall.',
              'Dashboard counts of profile visits, scans and contact clicks.',
              'Voice and text options in languages supported by the selected tools.',
            ].map((item) => (
              <li
                key={item}
                className="flex gap-3 rounded-2xl bg-white p-4 text-sm text-navy-700 shadow-soft"
              >
                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-leaf-600" />
                {item}
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Language support */}
      <section id="try-demo" className="py-16 px-4">
  <div className="mx-auto max-w-5xl">
    <div className="mb-8 text-center">
      <h2 className="text-3xl font-bold">Try LocalLift AI</h2>
      <p className="mt-3 text-gray-600">
        Experience how AI helps a local business reach more customers.
      </p>
    </div>

    <div className="grid gap-6 md:grid-cols-2">
      <div className="rounded-2xl border bg-white p-6">
        <h3 className="mb-4 text-xl font-semibold">1. Enter your business</h3>

        <label className="mb-2 block text-sm font-medium">
          Business name
        </label>
        <input
          id="demo-business-name"
          className="mb-4 w-full rounded-lg border p-3"
          placeholder="Example: Lakshmi Bakery"
        />

        <label className="mb-2 block text-sm font-medium">
          What does your business offer?
        </label>
        <textarea
          id="demo-business-description"
          className="mb-4 w-full rounded-lg border p-3"
          placeholder="Describe your products or services..."
          rows={4}
        />

        <button
          type="button"
          onClick={() => {
            const name = (
              document.getElementById("demo-business-name") as HTMLInputElement
            )?.value.trim();

            const description = (
              document.getElementById(
                "demo-business-description"
              ) as HTMLTextAreaElement
            )?.value.trim();

            const output = document.getElementById("demo-result");

            if (!name || !description) {
              if (output) {
                output.textContent =
                  "Please enter your business name and description.";
              }
              return;
            }

            if (output) {
              output.textContent =
                `${name} — ${description}. ` +
                `Welcome to ${name}! Discover our products and services.`;
            }
          }}
          className="rounded-lg bg-blue-600 px-5 py-3 font-medium text-white"
        >
          Generate Business Description
        </button>
      </div>

      <div className="rounded-2xl border bg-gray-50 p-6">
        <h3 className="mb-4 text-xl font-semibold">2. Your business preview</h3>

        <div
          id="demo-result"
          className="min-h-32 whitespace-pre-wrap rounded-lg border bg-white p-4"
        >
          Your generated business description will appear here.
        </div>

        <p className="mt-4 text-sm text-gray-500">
          This is a local interactive demo. Connect an AI API to generate
          real AI-written content.
        </p>
      </div>
    </div>
  </div>
</section>

      {/* Testimonials / useful information */}
      <section className="border-t border-navy-100 bg-navy-50/50 py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h2 className="text-center text-3xl font-extrabold text-navy-900">
            Built for everyday communication
          </h2>

          <p className="mx-auto mt-3 max-w-2xl text-center text-navy-500">
            LocalLift brings useful business and language tools together in one place.
          </p>

          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {[
              {
                icon: Languages,
                title: 'Understand more clearly',
                body: 'Use supported speech and translation tools to help understand spoken or written content.',
              },
              {
                icon: Globe,
                title: 'Communicate with confidence',
                body: 'Share your business details in a format customers can open and read.',
              },
              {
                icon: QrCode,
                title: 'Make your business easier to find',
                body: 'Give customers a public profile they can reach from a QR code or link.',
              },
            ].map((item) => (
              <article key={item.title} className="card p-6">
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-teal-50 text-teal-600">
                  <item.icon className="h-5 w-5" />
                </span>

                <h3 className="mt-4 text-lg font-bold text-navy-900">
                  {item.title}
                </h3>

                <p className="mt-2 text-sm leading-relaxed text-navy-500">
                  {item.body}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* CTA band */}
      <section className="pb-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="relative overflow-hidden rounded-3xl bg-navy-900 px-8 py-14 text-center sm:px-16">
            <div
              className="pointer-events-none absolute inset-0"
              style={{
                background:
                  'radial-gradient(50% 80% at 50% 120%, rgba(39,158,159,0.5) 0%, rgba(17,26,42,0) 70%)',
              }}
            />

            <div className="relative">
              <h2 className="text-3xl font-extrabold text-white sm:text-4xl">
                Ready to lift your business online?
              </h2>

              <p className="mx-auto mt-3 max-w-xl text-navy-200">
                Create an account, add your business details, and build a profile
                with a catalogue, QR code and analytics.
              </p>

              <div className="mt-8 flex flex-wrap justify-center gap-3">
                <button
                  onClick={() => navigate({ name: 'register' })}
                  className="btn-primary px-7 py-3 text-base"
                >
                  {t('nav.register')}
                </button>

                <button
                  onClick={() => navigate({ name: 'login' })}
                  className="inline-flex items-center gap-2 rounded-xl bg-white/10 px-7 py-3 text-base font-semibold text-white ring-1 ring-white/25 transition-colors hover:bg-white/20"
                >
                  <Phone className="h-4 w-4" />
                  {t('nav.login')}
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
function BusinessDemo() {
  const [name, setName] = useState("");
  const [category, setCategory] = useState("");
  const [location, setLocation] = useState("");
  const [details, setDetails] = useState("");
  const [profile, setProfile] = useState<{
    tagline: string;
    description: string;
  } | null>(null);
  const [error, setError] = useState("");

  function generateProfile() {
    if (!name.trim() || !category.trim() || !details.trim()) {
      setError("Please enter your business name, category, and services.");
      return;
    }

    const businessName = name.trim();
    const businessCategory = category.trim().toLowerCase();
    const businessDetails = details.trim();
    const businessLocation = location.trim();

    setProfile({
      tagline: `Discover something special at ${businessName}`,
      description:
        `${businessName} is a local ${businessCategory} business` +
        `${businessLocation ? ` in ${businessLocation}` : ""}. ` +
        `We offer ${businessDetails}. ` +
        `Visit us and experience friendly service and quality you can trust.`,
    });

    setError("");
  }

  return (
    <section id="try-demo" className="py-16">
      <div className="mx-auto max-w-5xl px-4">
        <div className="mb-8 text-center">
          <h2 className="text-3xl font-extrabold text-navy-900">
            Try LocalLift AI
          </h2>
          <p className="mt-3 text-navy-500">
            Create a sample business profile in seconds.
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          <div className="rounded-2xl border border-navy-100 bg-white p-6">
            <h3 className="mb-5 text-xl font-bold text-navy-900">
              Enter your business details
            </h3>

            <label className="mb-2 block text-sm font-medium">
              Business name
            </label>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Example: Lakshmi Bakery"
              className="mb-4 w-full rounded-xl border p-3"
            />

            <label className="mb-2 block text-sm font-medium">
              Business category
            </label>
            <input
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              placeholder="Bakery, salon, clothing shop..."
              className="mb-4 w-full rounded-xl border p-3"
            />

            <label className="mb-2 block text-sm font-medium">
              Location (optional)
            </label>
            <input
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="Example: Nellore"
              className="mb-4 w-full rounded-xl border p-3"
            />

            <label className="mb-2 block text-sm font-medium">
              Products or services
            </label>
            <textarea
              value={details}
              onChange={(e) => setDetails(e.target.value)}
              placeholder="Example: fresh cakes, pastries, and custom birthday cakes"
              rows={3}
              className="mb-4 w-full rounded-xl border p-3"
            />

            <button
              type="button"
              onClick={generateProfile}
              className="w-full rounded-xl bg-teal-600 px-5 py-3 font-semibold text-white hover:bg-teal-700"
            >
              Generate Business Profile
            </button>

            {error && (
              <p className="mt-3 text-sm text-red-600">{error}</p>
            )}
          </div>

          <div className="rounded-2xl border border-navy-100 bg-navy-50/50 p-6">
            <h3 className="mb-5 text-xl font-bold text-navy-900">
              Business preview
            </h3>

            {profile ? (
              <div className="rounded-2xl bg-white p-5 shadow-sm">
                <p className="text-sm font-semibold uppercase tracking-wide text-teal-600">
                  {category}
                </p>

                <h4 className="mt-2 text-2xl font-extrabold text-navy-900">
                  {name}
                </h4>

                {location && (
                  <p className="mt-1 text-sm text-navy-500">
                    {location}
                  </p>
                )}

                <p className="mt-4 text-lg font-semibold text-navy-800">
                  {profile.tagline}
                </p>

                <p className="mt-3 leading-relaxed text-navy-600">
                  {profile.description}
                </p>

                <div className="mt-5 rounded-xl bg-teal-50 p-3 text-sm text-teal-800">
                  Your business profile preview is ready.
                </div>
              </div>
            ) : (
              <div className="flex min-h-64 items-center justify-center rounded-2xl border border-dashed border-navy-200 bg-white p-6 text-center">
                <p className="text-navy-400">
                  Enter your business details and click Generate to see your
                  profile preview here.
                </p>
              </div>
            )}

            <p className="mt-4 text-xs text-navy-400">
              Demo content is generated from templates. Connect an AI service
              for genuine AI-generated content.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

