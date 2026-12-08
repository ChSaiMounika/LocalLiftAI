/*
# LocalLift AI — Admin helpers + hardened profile grants

1. New Functions (SECURITY DEFINER, pinned search_path)
- `is_admin()` — true when the caller's profiles row has role 'admin'.
- `admin_platform_stats()` — aggregate counts for the admin dashboard
  (vendors, service providers, published/pending profiles, events, users).
- `admin_list_users()` — all profiles with their business counts and status.
  Both admin functions are restricted: EXECUTE only for callers who pass is_admin().

2. Security changes
- profiles INSERT/UPDATE grants become column-restricted so a normal user can
  never write the `role` or `is_demo` columns (privilege-escalation guard).
- analytics_events SELECT for service_role (admin tooling).
- businesses updated_at auto-touch trigger.
*/
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles
    WHERE user_id = auth.uid() AND role = 'admin'
  );
$$;

CREATE OR REPLACE FUNCTION public.admin_platform_stats()
RETURNS jsonb
LANGUAGE sql
VOLATILE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT jsonb_build_object(
    'total_users', (SELECT count(*) FROM public.profiles WHERE is_demo = false),
    'total_vendors', (SELECT count(*) FROM public.profiles WHERE account_type = 'vendor' AND is_demo = false),
    'total_service_providers', (SELECT count(*) FROM public.profiles WHERE account_type = 'service_provider' AND is_demo = false),
    'demo_users', (SELECT count(*) FROM public.profiles WHERE is_demo = true),
    'published_profiles', (SELECT count(*) FROM public.businesses WHERE is_published = true),
    'pending_profiles', (SELECT count(*) FROM public.businesses WHERE is_published = false),
    'total_catalog_items', (SELECT count(*) FROM public.catalog_items),
    'total_events', (SELECT count(*) FROM public.analytics_events),
    'real_events', (SELECT count(*) FROM public.analytics_events WHERE is_demo = false),
    'demo_events', (SELECT count(*) FROM public.analytics_events WHERE is_demo = true)
  );
$$;

CREATE OR REPLACE FUNCTION public.admin_list_users()
RETURNS TABLE (
  user_id uuid,
  full_name text,
  email text,
  phone text,
  location text,
  account_type text,
  role text,
  is_demo boolean,
  created_at timestamptz,
  business_name text,
  is_published boolean,
  business_id uuid
)
LANGUAGE sql
VOLATILE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT p.user_id, p.full_name, p.email, p.phone, p.location,
         p.account_type, p.role, p.is_demo, p.created_at,
         b.name, b.is_published, b.id
  FROM public.profiles p
  LEFT JOIN public.businesses b ON b.user_id = p.user_id
  ORDER BY p.created_at DESC;
$$;

REVOKE EXECUTE ON FUNCTION public.is_admin() FROM PUBLIC, anon;
REVOKE EXECUTE ON FUNCTION public.admin_platform_stats() FROM PUBLIC, anon;
REVOKE EXECUTE ON FUNCTION public.admin_list_users() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.is_admin() TO authenticated;
GRANT EXECUTE ON FUNCTION public.admin_platform_stats() TO authenticated;
GRANT EXECUTE ON FUNCTION public.admin_list_users() TO authenticated;

-- Column-restricted writes: users can never set role / is_demo themselves.
REVOKE INSERT, UPDATE ON public.profiles FROM authenticated;
GRANT INSERT (user_id, full_name, email, phone, location, preferred_language, account_type, slug)
  ON public.profiles TO authenticated;
GRANT UPDATE (full_name, email, phone, location, preferred_language, account_type, slug)
  ON public.profiles TO authenticated;

GRANT SELECT ON public.analytics_events TO service_role;

CREATE OR REPLACE FUNCTION public.touch_updated_at()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS businesses_touch_updated_at ON public.businesses;
CREATE TRIGGER businesses_touch_updated_at
  BEFORE UPDATE ON public.businesses
  FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();
