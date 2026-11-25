import "server-only";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

type DbError = { code?: string; message: string };

/** Los triggers y funciones de la base lanzan mensajes en español (código P0001). */
export function dbErrorMessage(error: DbError) {
  if (error.code === "P0001") return error.message;
  if (error.code === "23514") return "Algún dato no cumple las reglas. Revisa el formulario.";
  if (error.code === "23505") return "Eso ya existe.";
  return "No pudimos guardar los cambios. Revisa tu conexión e inténtalo de nuevo.";
}

/** Cliente de Supabase con el usuario de la sesión; sin sesión, a /login. */
export async function requireUser() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  if (!data?.claims) redirect("/login");
  return { supabase, userId: data.claims.sub, email: String(data.claims.email ?? "").toLowerCase() };
}
