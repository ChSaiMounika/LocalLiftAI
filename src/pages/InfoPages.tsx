import type { Route } from '@/App';

export function AboutPage({ navigate }: { navigate: (r: Route) => void }) {
  return (
    <article className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <h1 className="text-3xl font-extrabold text-navy-900">About LocalLift AI</h1>
      <p className="mt-4 leading-relaxed text-navy-600">
        LocalLift AI helps street vendors and local service providers publish a digital business identity.
        You enter your own name, products, prices, hours and location by voice or text. The platform drafts
        descriptions from those facts, then waits for your approval before anything is public.
      </p>
      <p className="mt-3 leading-relaxed text-navy-600">
        Demonstration profiles on the Explore page are sample content. They are labelled and are not customer businesses.
      </p>
      <button className="btn-primary mt-6" onClick={() => navigate({ name: 'register' })}>Get Started</button>
    </article>
  );
}

export function PrivacyPage() {
  return (
    <article className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <h1 className="text-3xl font-extrabold text-navy-900">Privacy</h1>
      <div className="mt-4 space-y-3 leading-relaxed text-navy-600">
        <p>Your account, business profile, catalogue and approved content are stored in the project Supabase database. Row-level security limits edits to the signed-in owner.</p>
        <p>Published profiles are visible to anyone with the link or QR code. Draft profiles stay private.</p>
        <p>Voice audio is not stored. The browser turns speech into text on the device. Translation history stores the text you translated, not the recording.</p>
        <p>Analytics events record profile visits, QR opens, call clicks, WhatsApp clicks, shares and PDF downloads. They do not store a customer name.</p>
        <p>Passwords are handled by Supabase Auth and are not written into the “save and continue later” draft.</p>
      </div>
    </article>
  );
}

export function ContactPage({ navigate }: { navigate: (r: Route) => void }) {
  return (
    <article className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <h1 className="text-3xl font-extrabold text-navy-900">Contact</h1>
      <p className="mt-4 leading-relaxed text-navy-600">
        For help using LocalLift, open the assistant and ask in Telugu, Hindi or English. For account access, sign in with the email you registered.
      </p>
      <p className="mt-3 leading-relaxed text-navy-600">
        This demonstration build does not publish a support phone number. Use the assistant for product questions, or return to registration if you still need an account.
      </p>
      <div className="mt-6 flex flex-wrap gap-2">
        <button className="btn-primary" onClick={() => navigate({ name: 'assistant' })}>Open assistant</button>
        <button className="btn-secondary" onClick={() => navigate({ name: 'login' })}>Sign in</button>
      </div>
    </article>
  );
}
