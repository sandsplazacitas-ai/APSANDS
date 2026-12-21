import { createClient } from "@supabase/supabase-js";
// Las dos únicas variables de conexión (se definen en el archivo .env y en Netlify).
export const url = import.meta.env.VITE_SUPABASE_URL;
export const key = import.meta.env.VITE_SUPABASE_ANON_KEY;
export const envOk = Boolean(url && key);
export const supabase = createClient(url || "https://placeholder.supabase.co", key || "placeholder");
