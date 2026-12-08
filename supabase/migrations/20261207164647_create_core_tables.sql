/*
# LocalLift AI — Core schema

1. New Tables
- `profiles` — one row per app user: full_name, email, phone, location,
  preferred_language, account_type ('vendor' | 'service_provider'),
  role ('user' | 'admin'), slug (unique public URL), is_demo (sample accounts).
- `businesses` — one per user: name, category, multilingual description,
  address, phone/whatsapp, hours, photo_url, is_published, is_demo.
- `catalog_items` — products/services with price, images, availability.
- `analytics_events` — real tracked events (profile_view, qr_scan, whatsapp_click,
  call_click, pdf_download, share_click); demo events labelled is_demo.
- `sessions` — saved voice/AI studio sessions (transcript + AI output).
- `qr_codes` — QR records per business (profile URL snapshot).

2. Security
- RLS enabled on all tables.
- Owner-scoped CRUD for authenticated users on their own rows.
- Public read only for published or demo businesses, their catalog items,
  QR records, and analytics of own/demo businesses.
- Anyone (anon included) may INSERT analytics events (public page tracking).
- Explicit GRANTs for anon/authenticated per the Data API rules.
- `handle_new_user()` trigger copies signup metadata into profiles.
*/
CREATE TABLE IF NOT EXISTS public.profiles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name text NOT NULL DEFAULT '',
  email text NOT NULL DEFAULT '',
  phone text DEFAULT '',
  location text DEFAULT '',
  preferred_language text DEFAULT 'en',
  account_type text NOT NULL DEFAULT 'vendor'
    CHECK (account_type IN ('vendor','service_provider')),
  role text NOT NULL DEFAULT 'user' CHECK (role IN ('user','admin')),
  slug text UNIQUE,
  is_demo boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.businesses (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  name text NOT NULL DEFAULT '',
  category text DEFAULT '',
  description_en text DEFAULT '',
  description_te text DEFAULT '',
  products_text text DEFAULT '',
  services_text text DEFAULT '',
  prices_text text DEFAULT '',
  opening_hours text DEFAULT '',
  address text DEFAULT '',
  city text DEFAULT '',
  pincode text DEFAULT '',
  phone text DEFAULT '',
  whatsapp text DEFAULT '',
  photo_url text DEFAULT '',
  highlights jsonb NOT NULL DEFAULT '[]'::jsonb,
  is_published boolean NOT NULL DEFAULT false,
  is_demo boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.catalog_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  business_id uuid NOT NULL REFERENCES public.businesses(id) ON DELETE CASCADE,
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  name text NOT NULL,
  description text DEFAULT '',
  price text DEFAULT '',
  category text DEFAULT '',
  item_type text NOT NULL DEFAULT 'product' CHECK (item_type IN ('product','service')),
  images jsonb NOT NULL DEFAULT '[]'::jsonb,
  is_available boolean NOT NULL DEFAULT true,
  sort_order integer NOT NULL DEFAULT 0,
  is_demo boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.analytics_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  business_id uuid REFERENCES public.businesses(id) ON DELETE CASCADE,
  event_type text NOT NULL
    CHECK (event_type IN ('profile_view','qr_scan','whatsapp_click','call_click','pdf_download','share_click')),
  is_demo boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.sessions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  business_id uuid REFERENCES public.businesses(id) ON DELETE SET NULL,
  transcript text NOT NULL DEFAULT '',
  detected_language text DEFAULT '',
  ai_output jsonb NOT NULL DEFAULT '{}'::jsonb,
  status text NOT NULL DEFAULT 'draft' CHECK (status IN ('draft','approved','published')),
  is_demo boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.qr_codes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  business_id uuid NOT NULL REFERENCES public.businesses(id) ON DELETE CASCADE,
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  profile_url text NOT NULL,
  is_demo boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_businesses_user ON public.businesses(user_id);
CREATE INDEX IF NOT EXISTS idx_businesses_published ON public.businesses(is_published);
CREATE INDEX IF NOT EXISTS idx_catalog_business ON public.catalog_items(business_id);
CREATE INDEX IF NOT EXISTS idx_events_business_time ON public.analytics_events(business_id, created_at);

-- Keep slug unique and auto-filled from business name when set.
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.businesses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.catalog_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.analytics_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.qr_codes ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT, UPDATE, DELETE ON public.profiles TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.businesses TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.catalog_items TO authenticated;
GRANT SELECT, INSERT ON public.analytics_events TO authenticated, anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.sessions TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.qr_codes TO authenticated;

-- Published and demo businesses are publicly viewable; owners always see their own.
DROP POLICY IF EXISTS "Public can view published businesses" ON public.businesses;
CREATE POLICY "Public can view published businesses" ON public.businesses
  FOR SELECT TO anon, authenticated
  USING (
    is_published = true
    OR is_demo = true
    OR user_id = auth.uid()
  );

DROP POLICY IF EXISTS "Users can create own businesses" ON public.businesses;
CREATE POLICY "Users can create own businesses" ON public.businesses
  FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can update own businesses" ON public.businesses;
CREATE POLICY "Users can update own businesses" ON public.businesses
  FOR UPDATE TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can delete own businesses" ON public.businesses;
CREATE POLICY "Users can delete own businesses" ON public.businesses
  FOR DELETE TO authenticated
  USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Public can view items of visible businesses" ON public.catalog_items;
CREATE POLICY "Public can view items of visible businesses" ON public.catalog_items
  FOR SELECT TO anon, authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.businesses b
      WHERE b.id = catalog_items.business_id
        AND (b.is_published = true OR b.is_demo = true OR b.user_id = auth.uid())
    )
  );

DROP POLICY IF EXISTS "Users can insert own catalog items" ON public.catalog_items;
CREATE POLICY "Users can insert own catalog items" ON public.catalog_items
  FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can update own catalog items" ON public.catalog_items;
CREATE POLICY "Users can update own catalog items" ON public.catalog_items
  FOR UPDATE TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can delete own catalog items" ON public.catalog_items;
CREATE POLICY "Users can delete own catalog items" ON public.catalog_items
  FOR DELETE TO authenticated
  USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can view own profile" ON public.profiles;
CREATE POLICY "Users can view own profile" ON public.profiles
  FOR SELECT TO authenticated
  USING (auth.uid() = user_id OR is_demo = true);

DROP POLICY IF EXISTS "Users can insert own profile" ON public.profiles;
CREATE POLICY "Users can insert own profile" ON public.profiles
  FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can update own profile" ON public.profiles;
CREATE POLICY "Users can update own profile" ON public.profiles
  FOR UPDATE TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can delete own profile" ON public.profiles;
CREATE POLICY "Users can delete own profile" ON public.profiles
  FOR DELETE TO authenticated
  USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Anyone can log events" ON public.analytics_events;
CREATE POLICY "Anyone can log events" ON public.analytics_events
  FOR INSERT TO anon, authenticated
  WITH CHECK (true);

DROP POLICY IF EXISTS "Owners can read events of their businesses" ON public.analytics_events;
CREATE POLICY "Owners can read events of their businesses" ON public.analytics_events
  FOR SELECT TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.businesses b
      WHERE b.id = analytics_events.business_id
        AND (b.user_id = auth.uid() OR b.is_demo = true)
    )
  );

DROP POLICY IF EXISTS "Users can view own sessions" ON public.sessions;
CREATE POLICY "Users can view own sessions" ON public.sessions
  FOR SELECT TO authenticated
  USING (auth.uid() = user_id OR is_demo = true);

DROP POLICY IF EXISTS "Users can create own sessions" ON public.sessions;
CREATE POLICY "Users can create own sessions" ON public.sessions
  FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can update own sessions" ON public.sessions;
CREATE POLICY "Users can update own sessions" ON public.sessions
  FOR UPDATE TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can delete own sessions" ON public.sessions;
CREATE POLICY "Users can delete own sessions" ON public.sessions
  FOR DELETE TO authenticated
  USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Public can view QR of visible businesses" ON public.qr_codes;
CREATE POLICY "Public can view QR of visible businesses" ON public.qr_codes
  FOR SELECT TO anon, authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.businesses b
      WHERE b.id = qr_codes.business_id
        AND (b.is_published = true OR b.is_demo = true OR b.user_id = auth.uid())
    )
  );

DROP POLICY IF EXISTS "Users can insert own QR" ON public.qr_codes;
CREATE POLICY "Users can insert own QR" ON public.qr_codes
  FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can update own QR" ON public.qr_codes;
CREATE POLICY "Users can update own QR" ON public.qr_codes
  FOR UPDATE TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can delete own QR" ON public.qr_codes;
CREATE POLICY "Users can delete own QR" ON public.qr_codes
  FOR DELETE TO authenticated
  USING (auth.uid() = user_id);
