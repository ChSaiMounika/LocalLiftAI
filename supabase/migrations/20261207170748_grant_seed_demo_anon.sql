/*
# LocalLift AI — Allow anon to trigger demo seeding

The app calls seed_demo_data() on first load, often before anyone signs in.
This grants EXECUTE to anon so the demonstration mode initializes for
signed-out visitors. The function is idempotent and only touches rows
marked is_demo = true.
*/
REVOKE EXECUTE ON FUNCTION public.seed_demo_data() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.seed_demo_data() TO anon, authenticated, service_role;
