import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";

/**
 * Cierra la sesión local y vuelve al login. Se usa cuando el token sigue
 * vigente pero la cuenta ya no existe (p. ej. se borró), para evitar un
 * ciclo de redirecciones entre /inicio y /login.
 */
export async function GET(request: NextRequest) {
  const supabase = await createClient();
  await supabase.auth.signOut({ scope: "local" });
  return NextResponse.redirect(new URL("/login", request.nextUrl.origin));
}
