// Client Supabase del pannello admin: caricato solo lì, così il sito pubblico non ne paga il peso.
let client;

export async function getSupabase() {
  if (!client) {
    const { createClient } = await import('@supabase/supabase-js');
    client = createClient(import.meta.env.VITE_SUPABASE_URL, import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY);
  }
  return client;
}
