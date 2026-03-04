declare global {
  interface Window {
    __env?: Record<string, string>;
  }
}

export const environment = {
  supabaseUrl: window.__env?.SUPABASE_URL || '',
  supabaseAnonKey: window.__env?.SUPABASE_ANON_KEY || '',
  // Optional: set to true to use public buckets (recommended for MVP).
  supabaseStoragePublic: true,
};
