import * as supabaseJs from '@supabase/supabase-js';

declare global {
  interface Window {
    supabase: typeof supabaseJs;
  }
}

if (typeof window !== 'undefined' && (!window.supabase || typeof window.supabase.createClient !== 'function')) {
  window.supabase = supabaseJs;
}

const SUPABASE_URL = 'https://pofbogtouvyqbfngnvvy.supabase.co/';
const SUPABASE_ANON_KEY = 'sb_publishable_C0HI6fNnUwPU6OKhJk_W4Q_LE3HozsQ';
export const supabase = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
