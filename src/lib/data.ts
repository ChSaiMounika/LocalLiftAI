import { supabase } from './supabase';
import type { Business, CatalogItem, EventType, Profile } from './types';

export { profileUrl, qrProfileUrl, isLoopbackUrl, publicOrigin } from './public-url';

export function slugify(name: string): string {
  const base = name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\u0900-\u097F\u0B80-\u0BFF\u0C00-\u0C7F]+/g, '-')
    .replace(/^-+|-+$/g, '');
  const suffix = Math.random().toString(36).slice(2, 7);
  return `${base || 'business'}-${suffix}`;
}

export async function getOrCreateBusiness(profile: Profile | null, userId: string): Promise<Business> {
  const { data: existing } = await supabase
    .from('businesses')
    .select('*')
    .eq('user_id', userId)
    .maybeSingle();
  if (existing) return existing as Business;

  const seedName = profile?.full_name ? `${profile.full_name}'s Business` : 'My Business';
  const { data, error } = await supabase
    .from('businesses')
    .insert({
      user_id: userId,
      name: seedName,
      phone: profile?.phone ?? '',
      whatsapp: profile?.phone ?? '',
      address: profile?.location ?? '',
      city: profile?.location ?? '',
    })
    .select()
    .single();
  if (error) throw error;
  return data as Business;
}

export async function logEvent(businessId: string, eventType: EventType, isDemo = false): Promise<void> {
  const { error } = await supabase
    .from('analytics_events')
    .insert({ business_id: businessId, event_type: eventType, is_demo: isDemo });
  if (error) console.error('Failed to log event', error.message);
}

export function daysAgoIso(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() - days);
  return d.toISOString();
}

export function profileCompletion(b: Business | null): number {
  if (!b) return 0;
  const checks = [
    b.name && b.name !== "My Business" && !b.name.endsWith("'s Business"),
    !!b.category,
    !!(b.description_en || b.description_te),
    !!b.address,
    !!b.city,
    !!b.phone,
    !!b.whatsapp,
    !!b.photo_url,
    !!b.opening_hours,
    !!(b.products_text || b.services_text),
  ];
  const done = checks.filter(Boolean).length;
  return Math.round((done / checks.length) * 100);
}

export async function fetchCatalog(businessId: string): Promise<CatalogItem[]> {
  const { data, error } = await supabase
    .from('catalog_items')
    .select('*')
    .eq('business_id', businessId)
    .order('sort_order', { ascending: true });
  if (error) throw error;
  return (data ?? []) as CatalogItem[];
}
