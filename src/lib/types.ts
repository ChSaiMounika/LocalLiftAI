export type AccountType = 'vendor' | 'service_provider'|'user'|'admin';
export type UserRole = 'user' | 'admin';
export type ItemType = 'product' | 'service';
export type EventType =
  | 'profile_view'
  | 'qr_scan'
  | 'whatsapp_click'
  | 'call_click'
  | 'pdf_download'
  | 'share_click';

export interface Profile {
  id: string;
  user_id: string | null;
  full_name: string;
  email: string;
  phone: string | null;
  location: string | null;
  preferred_language: string | null;
  account_type: AccountType;
  role: UserRole;
  slug: string | null;
  is_demo: boolean;
  created_at: string;
}

export interface Business {
  id: string;
  user_id: string;
  name: string;
  category: string;
  description_en: string;
  description_te: string;
  products_text: string;
  services_text: string;
  prices_text: string;
  opening_hours: string;
  address: string;
  city: string;
  pincode: string;
  phone: string;
  whatsapp: string;
  photo_url: string;
  highlights: string[];
  is_published: boolean;
  is_demo: boolean;
  created_at: string;
  updated_at: string;
}

export interface CatalogItem {
  id: string;
  business_id: string;
  user_id: string;
  name: string;
  description: string;
  price: string;
  category: string;
  item_type: ItemType;
  images: string[];
  is_available: boolean;
  sort_order: number;
  is_demo: boolean;
  created_at: string;
}

export interface AnalyticsEvent {
  id: string;
  business_id: string | null;
  event_type: EventType;
  is_demo: boolean;
  created_at: string;
}

export interface VoiceSession {
  id: string;
  user_id: string;
  business_id: string | null;
  transcript: string;
  detected_language: string;
  ai_output: Record<string, unknown>;
  status: 'draft' | 'approved' | 'published';
  is_demo: boolean;
  created_at: string;
}

export interface QrRecord {
  id: string;
  business_id: string;
  user_id: string;
  profile_url: string;
  is_demo: boolean;
  created_at: string;
}

export interface AdminStats {
  total_users: number;
  total_vendors: number;
  total_service_providers: number;
  demo_users: number;
  published_profiles: number;
  pending_profiles: number;
  total_catalog_items: number;
  total_events: number;
  real_events: number;
  demo_events: number;
}

export interface AdminUserRow {
  user_id: string | null;
  full_name: string;
  email: string;
  phone: string;
  location: string;
  account_type: string;
  role: string;
  is_demo: boolean;
  created_at: string;
  business_name: string | null;
  is_published: boolean | null;
  business_id: string | null;
}
