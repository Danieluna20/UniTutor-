import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import type { Database } from "@/lib/supabase/database.types";

// Rutas que exigen sesión.
const PROTECTED = ["/inicio", "/tutorias", "/perfil", "/solicitudes", "/sesiones", "/notificaciones", "/recuperar/nueva"];
// Rutas solo para visitantes: con sesión se va directo a /inicio.
const GUEST_ONLY = ["/", "/login", "/registro"];

const matches = (pathname: string, routes: string[]) =>
  routes.some((route) => pathname === route || (route !== "/" && pathname.startsWith(`${route}/`)));

/**
 * Se ejecuta antes de cada página: refresca la sesión de Supabase (cookies)
 * y redirige según haya o no sesión. Las acciones del servidor vuelven a
 * verificar al usuario; esto es solo la primera barrera.
 */
export async function proxy(request: NextRequest) {
  let response = NextResponse.next({ request });
  const pending: { headers: Record<string, string> } = { headers: {} };

  const supabase = createServerClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet, headers) {
          for (const { name, value } of cookiesToSet) request.cookies.set(name, value);
          response = NextResponse.next({ request });
          for (const { name, value, options } of cookiesToSet) response.cookies.set(name, value, options);
          pending.headers = headers;
          for (const [key, value] of Object.entries(headers)) response.headers.set(key, value);
        },
      },
    },
  );

  // Valida el token (y lo refresca si venció). No poner código entre la
  // creación del cliente y esta llamada.
  const { data } = await supabase.auth.getClaims();
  const signedIn = Boolean(data?.claims);
  const { pathname, searchParams } = request.nextUrl;

  const redirectTo = (url: URL) => {
    const redirect = NextResponse.redirect(url);
    for (const cookie of response.cookies.getAll()) redirect.cookies.set(cookie);
    for (const [key, value] of Object.entries(pending.headers)) redirect.headers.set(key, value);
    return redirect;
  };

  // Enlaces de correo que caen en la raíz (si Supabase usó la Site URL).
  if (pathname === "/" && (searchParams.has("token_hash") || searchParams.has("code"))) {
    const url = request.nextUrl.clone();
    url.pathname = "/auth/confirm";
    return redirectTo(url);
  }

  if (!signedIn && matches(pathname, PROTECTED)) {
    const url = request.nextUrl.clone();
    url.pathname = "/login";
    url.search = "";
    if (pathname !== "/recuperar/nueva") url.searchParams.set("next", pathname);
    return redirectTo(url);
  }

  if (signedIn && matches(pathname, GUEST_ONLY)) {
    const url = request.nextUrl.clone();
    url.pathname = "/inicio";
    url.search = "";
    return redirectTo(url);
  }

  return response;
}

export const config = {
  matcher: [
    // Todo menos archivos estáticos, imágenes, íconos y PWA.
    "/((?!_next/static|_next/image|favicon.ico|icon.svg|apple-icon.png|manifest.webmanifest|sw.js|offline.html|icons/|images/|brand/).*)",
  ],
};
