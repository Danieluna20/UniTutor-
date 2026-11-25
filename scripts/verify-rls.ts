/**
 * Verifica las reglas de acceso (RLS) contra el proyecto de Supabase usando
 * las cuentas de ejemplo. Ejecutar después de `npm run seed`:
 *
 *   npm run verify:rls
 *
 * Solo lee datos; no modifica nada.
 */
import { loadEnvConfig } from "@next/env";
import { createClient } from "@supabase/supabase-js";
import type { Database } from "../src/lib/supabase/database.types";

loadEnvConfig(process.cwd());

const url = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!;
const password = process.env.SEED_USER_PASSWORD!;
const options = { auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false } };

let failures = 0;
function ok(condition: boolean, message: string) {
  console.log(`${condition ? "✔" : "✘"} ${message}`);
  if (!condition) failures++;
}

async function as(user: string) {
  const client = createClient<Database>(url, key, options);
  const { error } = await client.auth.signInWithPassword({ email: `${user}@unitutor.test`, password });
  if (error) throw new Error(`No se pudo iniciar sesión como ${user}: ${error.message}`);
  return client;
}

async function count(client: Awaited<ReturnType<typeof as>>, table: "requests" | "offers" | "sessions" | "notifications") {
  const { count, error } = await client.from(table).select("*", { count: "exact", head: true });
  if (error) throw new Error(`${table}: ${error.message}`);
  return count ?? 0;
}

async function main() {
  // Sin sesión
  const anon = createClient<Database>(url, key, options);
  const careers = await anon.from("careers").select("id");
  ok(careers.data?.length === 13, "visitante sin sesión ve las 13 carreras (las necesita el registro)");
  const anonRequests = await anon.from("requests").select("id");
  ok(!anonRequests.data?.length, "visitante sin sesión no ve solicitudes");

  // Estudiantes
  const laura = await as("laura");
  ok((await count(laura, "requests")) === 2, "Laura ve solo sus 2 solicitudes");
  ok((await count(laura, "offers")) === 2, "Laura ve las 2 ofertas de sus solicitudes");
  const star = await laura.from("profiles").select("*");
  ok(Boolean(star.error), "select('*') sobre profiles bloqueado (correo y teléfono protegidos)");
  const basic = await laura.from("profiles").select("id, full_name, career_id, semester, role");
  ok((basic.data?.length ?? 0) === 13, "datos básicos de perfiles visibles para usuarios con sesión");
  const me = await laura.rpc("get_my_profile");
  ok(me.data?.email === "laura@unitutor.test" && me.data?.phone === "+573000000001", "get_my_profile devuelve su correo y teléfono");
  const session = await laura.from("sessions").select("id, location, total_cost").eq("status", "confirmada").single();
  ok(session.data?.location === "Biblioteca · Piso 2" && session.data?.total_cost === 25000, "sesión confirmada con lugar y costo total $25.000");
  const contacts = await laura.rpc("get_session_contacts", { p_session_id: session.data!.id });
  ok(contacts.data?.length === 1 && contacts.data[0].full_name === "Carlos Mendoza", "Laura obtiene el WhatsApp de su tutor");

  const sofia = await as("sofia");
  ok((await count(sofia, "requests")) === 1, "Sofía (invitación pendiente) ve la solicitud a la que la invitaron");
  const sara = await as("sara");
  ok((await count(sara, "requests")) === 0 && (await count(sara, "notifications")) === 0, "Sara (nueva) no ve solicitudes ni avisos");

  // Tutores
  const andres = await as("andres");
  ok((await count(andres, "requests")) === 8, "Andrés ve las 7 solicitudes de las que recibió alerta + la suya");
  ok((await count(andres, "offers")) === 3, "Andrés ve solo sus 3 ofertas, no las de otros tutores");
  const matches = await andres.from("notifications").select("possible_match").eq("type", "nueva_solicitud");
  ok(matches.data?.filter((n) => n.possible_match).length === 5, "Andrés tiene 5 alertas marcadas como posible coincidencia");

  const carlos = await as("carlos");
  const foreignContacts = await carlos.rpc("get_session_contacts", { p_session_id: (await andres.from("sessions").select("id").eq("status", "confirmada").single()).data!.id });
  ok(!foreignContacts.data?.length, "Carlos no obtiene teléfonos de una sesión ajena");

  const pedro = await as("pedro");
  const pedroRequests = await pedro.from("requests").select("subject_text");
  ok(pedroRequests.data?.length === 1 && pedroRequests.data[0].subject_text === "Álgebra Lineal", "Pedro (Matemáticas) solo ve la solicitud de su carrera");
  const tomas = await as("tomas");
  ok((await count(tomas, "requests")) === 0, "Tomás (Química) no ve solicitudes de otras carreras");

  const stats = await laura.rpc("get_tutor_stats", { p_tutor_ids: [(await carlos.auth.getUser()).data.user!.id] });
  ok(Number(stats.data?.[0]?.completed_sessions) === 1, "Carlos tiene 1 tutoría completada");

  console.log(failures === 0 ? "\nTodo OK" : `\n${failures} comprobaciones fallaron`);
  process.exit(failures ? 1 : 0);
}

main().catch((error: unknown) => {
  console.error(`✘ ${error instanceof Error ? error.message : String(error)}`);
  process.exit(1);
});
