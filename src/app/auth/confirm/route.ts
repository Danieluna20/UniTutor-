import type { EmailOtpType } from "@supabase/supabase-js";
import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";

const OTP_TYPES: EmailOtpType[] = ["signup", "email", "recovery", "invite", "magiclink", "email_change"];

/**
 * Destino de los enlaces de los correos de Supabase (confirmar cuenta y
 * recuperar contraseña). Abre la sesión y lleva a la pantalla que corresponde.
 */
export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const tokenHash = searchParams.get("token_hash");
  const type = searchParams.get("type") as EmailOtpType | null;
  const code = searchParams.get("code");
  const supabase = await createClient();

  const go = (path: string) => NextResponse.redirect(new URL(path, request.nextUrl.origin));

  if (tokenHash && type && OTP_TYPES.includes(type)) {
    const { error } = await supabase.auth.verifyOtp({ type, token_hash: tokenHash });
    if (!error) return go(type === "recovery" ? "/recuperar/nueva" : "/inicio");
    return go("/login?error=enlace");
  }

  // Flujo PKCE (plantilla de correo por defecto de Supabase): solo funciona
  // si el enlace se abre en el mismo navegador donde se hizo el registro.
  if (code) {
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) return go("/inicio");
  }

  return go("/login?error=enlace");
}
