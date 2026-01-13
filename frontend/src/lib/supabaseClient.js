import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://ylgphyxdefivatekqvxw.supabase.co';
const supabaseKey = 'sb_publishable_POtxiMiN4WavCrBEQhwxZg_nWJwqzSr';

export const supabase = createClient(supabaseUrl, supabaseKey);
