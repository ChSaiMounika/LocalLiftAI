/*
# LocalLift AI — Tighten anon grants + admin guards

1. Privilege changes
- Remove table-level UPDATE/DELETE grants from `anon` on businesses,
  catalog_items, qr_codes, sessions (anon is read-only + event-logging).
- Remove table-level INSERT/UPDATE/DELETE grants from `anon` on businesses,
  catalog_items, qr_codes, sessions entirely; SELECT stays for public pages.
- Remove anon SELECT on analytics_events (only owners read events).

2. Function guards
- admin_platform_stats() and admin_list_users() now check is_admin() inside
  the function body (defense in depth alongside revoked EXECUTE for anon).
*/
REVOKE UPDATE, DELETE, INSERT ON public.businesses FROM anon;
REVOKE UPDATE, DELETE, INSERT ON public.catalog_items FROM anon;
REVOKE UPDATE, DELETE, INSERT ON public.qr_codes FROM anon;
REVOKE UPDATE, DELETE, INSERT ON public.sessions FROM anon;
REVOKE SELECT ON public.analytics_events FROM anon;

CREATE OR REPLACE FUNCTION public.admin_platform_stats()
RETURNS jsonb
LANGUAGE sql
VOLATILE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT CASE WHEN public.is_admin() THEN (
    jsonb_build_object(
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
    )
  ) ELSE NULL END;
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
  WHERE public.is_admin()
  ORDER BY p.created_at DESC;
$$;
