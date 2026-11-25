import { createBrowserClient } from "@supabase/ssr";
import type { Database } from "./database.types";
import { supabasePublicEnv } from "./env";

/**
 * Cliente de Supabase para componentes de cliente ("use client"):
 * formularios, suscripciones Realtime, etc. Usa la sesión guardada en cookies.
 */
export function createClient() {
  const { url, publishableKey } = supabasePublicEnv();
  return createBrowserClient<Database>(url, publishableKey);
}
