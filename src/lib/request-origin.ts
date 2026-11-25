import "server-only";
import { headers } from "next/headers";

/**
 * Origen (protocolo + host) de la petición actual. Los enlaces de los correos
 * de Supabase vuelven aquí, así funcionan igual en localhost, en la IP de la
 * red local (pruebas desde el celular) y en Vercel. Supabase solo acepta los
 * orígenes de su lista de "Redirect URLs".
 */
export async function requestOrigin() {
  const list = await headers();
  const host = list.get("x-forwarded-host") ?? list.get("host");
  if (!host) return process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
  const isLocal = /^(localhost|127\.|10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(host);
  const protocol = list.get("x-forwarded-proto") ?? (isLocal ? "http" : "https");
  return `${protocol}://${host}`;
}
