import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://thwvhkxaifyqeenwlxon.supabase.co';
const supabaseKey = 'sb_publishable_pksaG_A_bDNzwTgwYNIQxg_-0lOSC-g';

export const getSupabaseClient = () => createClient(supabaseUrl, supabaseKey);