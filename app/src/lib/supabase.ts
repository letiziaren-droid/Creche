import { createClient } from '@supabase/supabase-js';

declare global {
  interface Window {
    CRECHE_CONFIG?: {
      supabaseUrl?: string;
      supabaseAnonKey?: string;
    };
  }
}

const config = window.CRECHE_CONFIG;

if (!config?.supabaseUrl || !config?.supabaseAnonKey) {
  throw new Error('Supabase configuration is missing. Check public/creche-config.js.');
}

// The publishable/anon key is intended for browser use. Never put a service-role key here.
export const supabase = createClient(config.supabaseUrl, config.supabaseAnonKey, {
  auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true },
});
