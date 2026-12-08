/** Languages LocalLift can actually offer, split by capability. */

export interface LanguageOption {
  code: string;
  speech: string;
  label: string;
  native: string;
  /** MyMemory and common machine translators accept this ISO code. */
  translate: boolean;
  /** Web Speech in Chromium. Not a guarantee on every device. */
  speechInChrome: boolean;
}

export const LANGUAGES: LanguageOption[] = [
  { code: 'te', speech: 'te-IN', label: 'Telugu', native: 'తెలుగు', translate: true, speechInChrome: true },
  { code: 'hi', speech: 'hi-IN', label: 'Hindi', native: 'हिन्दी', translate: true, speechInChrome: true },
  { code: 'ta', speech: 'ta-IN', label: 'Tamil', native: 'தமிழ்', translate: true, speechInChrome: true },
  { code: 'kn', speech: 'kn-IN', label: 'Kannada', native: 'ಕನ್ನಡ', translate: true, speechInChrome: true },
  { code: 'ml', speech: 'ml-IN', label: 'Malayalam', native: 'മലയാളം', translate: true, speechInChrome: true },
  { code: 'bn', speech: 'bn-IN', label: 'Bengali', native: 'বাংলা', translate: true, speechInChrome: true },
  { code: 'mr', speech: 'mr-IN', label: 'Marathi', native: 'मराठी', translate: true, speechInChrome: true },
  { code: 'gu', speech: 'gu-IN', label: 'Gujarati', native: 'ગુજરાતી', translate: true, speechInChrome: true },
  { code: 'pa', speech: 'pa-IN', label: 'Punjabi', native: 'ਪੰਜਾਬੀ', translate: true, speechInChrome: true },
  { code: 'or', speech: 'or-IN', label: 'Odia', native: 'ଓଡ଼ିଆ', translate: false, speechInChrome: true },
  { code: 'ur', speech: 'ur-IN', label: 'Urdu', native: 'اردو', translate: true, speechInChrome: true },
  { code: 'as', speech: 'as-IN', label: 'Assamese', native: 'অসমীয়া', translate: false, speechInChrome: true },
  { code: 'en', speech: 'en-IN', label: 'English', native: 'English', translate: true, speechInChrome: true },
  { code: 'es', speech: 'es-ES', label: 'Spanish', native: 'Español', translate: true, speechInChrome: true },
  { code: 'fr', speech: 'fr-FR', label: 'French', native: 'Français', translate: true, speechInChrome: true },
  { code: 'de', speech: 'de-DE', label: 'German', native: 'Deutsch', translate: true, speechInChrome: true },
  { code: 'ar', speech: 'ar-SA', label: 'Arabic', native: 'العربية', translate: true, speechInChrome: true },
];

export function languageByCode(code: string): LanguageOption | undefined {
  return LANGUAGES.find((l) => l.code === code);
}

export function speechTag(code: string): string {
  return languageByCode(code)?.speech ?? 'en-IN';
}

export const TRANSLATABLE = LANGUAGES.filter((l) => l.translate);

export const BUSINESS_CATEGORIES = [
  'Food & Tiffin',
  'Vegetables & Groceries',
  'Fruits',
  'Clothing',
  'Handicrafts',
  'Tailoring',
  'Beauty & Salon',
  'Electrical & Repair',
  'Plumbing',
  'Tuition & Coaching',
  'Transport',
  'Home services',
  'Other',
];

export const INDIAN_STATES = [
  'Andhra Pradesh',
  'Telangana',
  'Tamil Nadu',
  'Karnataka',
  'Kerala',
  'Maharashtra',
  'Gujarat',
  'Rajasthan',
  'Delhi',
  'Uttar Pradesh',
  'West Bengal',
  'Odisha',
  'Punjab',
  'Bihar',
  'Madhya Pradesh',
  'Assam',
  'Other',
];
