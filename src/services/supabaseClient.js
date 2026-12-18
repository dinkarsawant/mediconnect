// src/services/supabaseClient.js
import { createClient } from '@supabase/supabase-js';

const supabaseUrl =
  import.meta.env.VITE_SUPABASE_URL ||
  'https://iziuaagqicgjdefxekop.supabase.co';

const supabaseKey =
  import.meta.env.VITE_SUPABASE_ANON_KEY ||
  'sb_publishable_-FzbYp5Ceu4yZ3HB9zs_fg_cJdwtQp9';

export const supabase = createClient(supabaseUrl, supabaseKey);