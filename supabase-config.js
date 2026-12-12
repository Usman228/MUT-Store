// Paste your keys from Supabase -> Project Settings -> API
const SUPABASE_URL = "PASTE_YOUR_SUPABASE_URL";
const SUPABASE_ANON_KEY = "PASTE_YOUR_SUPABASE_ANON_KEY";
window.sb = supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
