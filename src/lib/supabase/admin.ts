import "server-only";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { env } from "../env";

/** Cliente com a service role: só no servidor. As tabelas _analisa não abrem para anon/authenticated. */
let cliente: SupabaseClient | null = null;
export function admin(): SupabaseClient {
  if (!cliente)
    cliente = createClient(env.supabaseUrl, env.supabaseServiceKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
  return cliente;
}
