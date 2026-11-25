import "server-only";
import { createClient } from "@supabase/supabase-js";
import type { Database } from "./database.types";
import { supabasePublicEnv, supabaseSecretKey } from "./env";

/**
 * Cliente con la clave secreta: ignora RLS. Solo para tareas del servidor
 * que no actúan como un usuario (p. ej. enviar los correos de alerta).
 * Nunca importarlo desde código de cliente.
 */
export function createAdminClient() {
  const { url } = supabasePublicEnv();
  return createClient<Database>(url, supabaseSecretKey(), {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  });
}
