import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { environment } from '../../environments/environment';

if (!environment.supabaseUrl || !environment.supabaseAnonKey) {
  // eslint-disable-next-line no-console
  console.warn(
    '[Supabase] Missing SUPABASE_URL or SUPABASE_ANON_KEY. Set them in Netlify env vars.',
  );
}

export const supabase: SupabaseClient = createClient(
  environment.supabaseUrl,
  environment.supabaseAnonKey,
);
