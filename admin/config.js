// Shared Supabase Client Configuration for GazaP2Psells
const SUPABASE_URL = "https://zeyjymhrioepqhaffubj.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_o9YL3LgS-0S3j6aZnf8tvg_2btYcqud";

window.supabaseClient = null;

if (window.supabase && SUPABASE_URL.startsWith("https://")) {
    window.supabaseClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
}