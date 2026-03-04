declare global {
  interface Window {
    __env?: Record<string, string>;
  }
}

export const environment = {
  supabaseUrl: (window as any).__env?.['SUPABASE_URL'] || '',
  supabaseAnonKey: (window as any).__env?.['SUPABASE_ANON_KEY'] || '',
  supabaseStoragePublic: true,
};
