import "server-only";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

/**
 * Perfil del usuario con sesión (incluye correo y teléfono propios).
 * Si no hay sesión o perfil, redirige a /login. Llamar dentro de <Suspense>:
 * lee cookies de la petición.
 */
export async function getMyProfile() {
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getClaims();
  if (!auth?.claims) redirect("/login");

  const { data: profile, error } = await supabase.rpc("get_my_profile");
  if (error) throw new Error(`No se pudo cargar tu perfil: ${error.message}`);
  // Token vigente pero sin cuenta: cerrar la sesión (si no, /login y /inicio
  // se redirigen entre sí).
  if (!profile?.id) redirect("/auth/salir");
  return profile;
}

export type MyProfile = Awaited<ReturnType<typeof getMyProfile>>;
