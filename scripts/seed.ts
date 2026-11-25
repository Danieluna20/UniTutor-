/**
 * Datos de ejemplo de UniTutor.
 *
 *   npm run seed            borra los datos de ejemplo anteriores y los vuelve a crear
 *   npm run seed -- --clean solo borra los datos de ejemplo y quita el dominio de prueba
 *
 * Usa cuentas del dominio de prueba `unitutor.test` (nunca se les envían correos).
 * Todas comparten la contraseña SEED_USER_PASSWORD de .env.local.
 *
 * Las acciones (crear solicitudes, invitar, ofertar, elegir tutor...) se hacen
 * iniciando sesión como cada usuario, así que pasan por las mismas políticas
 * RLS y funciones que usa la app. Si algo falla aquí, también fallaría en la app.
 */
import { loadEnvConfig } from "@next/env";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "../src/lib/supabase/database.types";

loadEnvConfig(process.cwd());

const DEMO_DOMAIN = "unitutor.test";
const CLEAN_ONLY = process.argv.includes("--clean");

function env(name: string) {
  const value = process.env[name];
  if (!value) {
    console.error(`✘ Falta ${name} en .env.local (revisa .env.example).`);
    process.exit(1);
  }
  return value;
}

const url = env("NEXT_PUBLIC_SUPABASE_URL");
const publishableKey = env("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY");
const secretKey = env("SUPABASE_SECRET_KEY");
const password = CLEAN_ONLY ? "" : env("SEED_USER_PASSWORD");

type Client = SupabaseClient<Database>;
const clientOptions = { auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false } };
const admin: Client = createClient<Database>(url, secretKey, clientOptions);

// Datos de la rama exitosa de una respuesta de Supabase ({ data, error: null }).
type Ok<R> = Extract<R, { error: null }> extends { data: infer D } ? D : never;

/** Devuelve los datos o lanza un error con contexto. */
function check<R extends { data: unknown; error: { message: string } | null }>(label: string, result: R): Ok<R> {
  if (result.error) throw new Error(`${label}: ${result.error.message}`);
  return result.data as Ok<R>;
}

// --- Fechas en hora de Colombia (UTC−5, sin horario de verano) ---------
function bogota(daysFromToday: number, hour: number, minute = 0) {
  const nowInBogota = new Date(Date.now() - 5 * 3_600_000);
  return new Date(
    Date.UTC(nowInBogota.getUTCFullYear(), nowInBogota.getUTCMonth(), nowInBogota.getUTCDate() + daysFromToday, hour + 5, minute),
  ).toISOString();
}

// --- Usuarios -----------------------------------------------------------
type Role = Database["public"]["Enums"]["user_role"];
type DemoUser = {
  key: string;
  name: string;
  career: number;
  semester: number;
  role: Role;
  phone?: string;
  rate?: number;
  subjects?: string[];
  note: string;
};

const USERS: DemoUser[] = [
  { key: "laura", name: "Laura Gómez", career: 1, semester: 5, role: "estudiante", phone: "+573000000001", note: "estudiante con solicitudes y una sesión confirmada" },
  { key: "andres", name: "Andrés Martínez", career: 1, semester: 8, role: "ambos", phone: "+573000000002", rate: 20000, subjects: ["Bases de Datos I", "Programación"], note: "tutor y estudiante, con alertas y posibles coincidencias" },
  { key: "carlos", name: "Carlos Mendoza", career: 1, semester: 9, role: "tutor", phone: "+573000000003", rate: 25000, subjects: ["Cálculo Diferencial", "Cálculo Integral"], note: "tutor con sesión confirmada y una completada" },
  { key: "mateo", name: "Mateo Ríos", career: 1, semester: 3, role: "estudiante", note: "estudiante de semestre bajo" },
  { key: "valeria", name: "Valeria Castro", career: 1, semester: 5, role: "estudiante", note: "estudiante con solicitud abierta" },
  { key: "camila", name: "Camila Gómez", career: 1, semester: 5, role: "estudiante", phone: "+573000000006", note: "amiga invitada (aceptó)" },
  { key: "felipe", name: "Andrés Felipe Ruiz", career: 1, semester: 5, role: "estudiante", note: "amigo invitado (aceptó)" },
  { key: "sofia", name: "Sofía Mena", career: 1, semester: 4, role: "estudiante", note: "amiga invitada (pendiente)" },
  { key: "pedro", name: "Pedro Díaz", career: 4, semester: 9, role: "tutor", rate: 18000, subjects: ["Álgebra Lineal"], note: "tutor de Matemáticas" },
  { key: "daniela", name: "Daniela Torres", career: 4, semester: 2, role: "estudiante", note: "estudiante de Matemáticas" },
  { key: "juliana", name: "Juliana Pérez", career: 12, semester: 8, role: "ambos", note: "tutora de Enfermería sin asignaturas declaradas" },
  { key: "sara", name: "Sara López", career: 1, semester: 2, role: "estudiante", note: "estudiante nueva, sin solicitudes (estado vacío)" },
  { key: "tomas", name: "Tomás Vega", career: 3, semester: 7, role: "tutor", rate: 15000, note: "tutor de Química sin alertas (estado vacío)" },
];

const emailOf = (key: string) => `${key}@${DEMO_DOMAIN}`;

// --- Limpieza -----------------------------------------------------------
async function demoUserIds() {
  const ids: string[] = [];
  for (let page = 1; ; page++) {
    const { users } = check("listar usuarios", await admin.auth.admin.listUsers({ page, perPage: 1000 }));
    for (const user of users) if (user.email?.endsWith(`@${DEMO_DOMAIN}`)) ids.push(user.id);
    if (users.length < 1000) break;
  }
  return ids;
}

async function clean() {
  const ids = await demoUserIds();
  if (ids.length > 0) {
    // Primero las solicitudes: arrastran ofertas, sesiones, participantes y avisos.
    check("borrar solicitudes de ejemplo", await admin.from("requests").delete().in("student_id", ids));
    check("borrar sesiones de ejemplo", await admin.from("sessions").delete().in("tutor_id", ids));
    for (const id of ids) check("borrar usuario de ejemplo", await admin.auth.admin.deleteUser(id));
  }
  console.log(`✔ ${ids.length} cuentas de ejemplo borradas`);
}

// --- Creación -----------------------------------------------------------
const sessions = new Map<string, Client>();
const ids = new Map<string, string>();

async function as(key: string) {
  const existing = sessions.get(key);
  if (existing) return existing;
  const client = createClient<Database>(url, publishableKey, clientOptions);
  check(`iniciar sesión como ${key}`, await client.auth.signInWithPassword({ email: emailOf(key), password }));
  sessions.set(key, client);
  return client;
}

async function createUsers() {
  for (const user of USERS) {
    const { user: created } = check(
      `crear ${user.key}`,
      await admin.auth.admin.createUser({
        email: emailOf(user.key),
        password,
        email_confirm: true,
        user_metadata: { full_name: user.name, career_id: user.career, semester: user.semester, role: user.role },
      }),
    );
    ids.set(user.key, created.id);
    if (user.phone || user.rate) {
      check(
        `perfil de ${user.key}`,
        await admin.from("profiles").update({ phone: user.phone ?? null, hourly_rate: user.rate ?? null }).eq("id", created.id),
      );
    }
    if (user.subjects?.length) {
      // Como el propio tutor, para pasar por la política de RLS.
      const client = await as(user.key);
      check(
        `asignaturas de ${user.key}`,
        await client.from("tutor_subjects").insert(user.subjects.map((name) => ({ tutor_id: created.id, name }))),
      );
    }
  }
  console.log(`✔ ${USERS.length} cuentas creadas`);
}

type NewRequest = {
  career: number;
  subject: string;
  topic: string;
  description?: string;
  at: string;
  minutes: 60 | 90 | 120;
};

async function createRequest(studentKey: string, request: NewRequest) {
  const client = await as(studentKey);
  const row = check(
    `solicitud de ${studentKey}`,
    await client
      .from("requests")
      .insert({
        student_id: ids.get(studentKey)!,
        career_id: request.career,
        subject_text: request.subject,
        topic: request.topic,
        description: request.description ?? null,
        scheduled_at: request.at,
        duration_minutes: request.minutes,
      })
      .select("id")
      .single(),
  );
  return row.id;
}

async function invite(organizerKey: string, requestId: string, friendKey: string, response?: boolean) {
  const rows = check(
    `invitar a ${friendKey}`,
    await (await as(organizerKey)).rpc("invite_participant", { p_request_id: requestId, p_email: emailOf(friendKey) }),
  );
  if (response !== undefined) {
    check(
      `${friendKey} responde`,
      await (await as(friendKey)).rpc("respond_invitation", { p_participant_id: rows[0].participant_id, p_accept: response }),
    );
  }
}

async function offer(tutorKey: string, requestId: string, rate: number) {
  return check(`oferta de ${tutorKey}`, await (await as(tutorKey)).rpc("make_offer", { p_request_id: requestId, p_hourly_rate: rate }));
}

async function choose(studentKey: string, offerId: string) {
  return check(`elegir tutor (${studentKey})`, await (await as(studentKey)).rpc("accept_offer", { p_offer_id: offerId }));
}

/** Pasa una sesión al pasado y la marca como completada (solo para datos de ejemplo). */
async function completeInPast(sessionId: string, requestId: string, daysAgo: number) {
  const when = bogota(-daysAgo, 16);
  check("mover solicitud al pasado", await admin.from("requests").update({ scheduled_at: when }).eq("id", requestId));
  check(
    "completar sesión",
    await admin.from("sessions").update({ scheduled_at: when, status: "completada", completed_at: when }).eq("id", sessionId),
  );
}

async function createActivity() {
  // 1. Laura · grupal, abierta, con una oferta de Andrés (pantallas "Solicitud enviada" y "Tutor aceptó").
  const r1 = await createRequest("laura", {
    career: 1,
    subject: "Bases de Datos I",
    topic: "Modelo relacional",
    description: "No entiendo cómo pasar las relaciones muchos a muchos al modelo relacional.",
    at: bogota(1, 15),
    minutes: 60,
  });
  await invite("laura", r1, "camila", true);
  await invite("laura", r1, "felipe", true);
  await invite("laura", r1, "sofia");
  await offer("andres", r1, 20000);

  // 2. Laura · confirmada con Carlos, con lugar (pantalla "Sesión confirmada").
  const r2 = await createRequest("laura", {
    career: 1,
    subject: "Cálculo Diferencial",
    topic: "Regla de la cadena y derivadas",
    at: bogota(2, 10),
    minutes: 60,
  });
  const s2 = await choose("laura", await offer("carlos", r2, 25000));
  check("lugar", await (await as("carlos")).rpc("set_session_location", { p_session_id: s2, p_location: "Biblioteca · Piso 2" }));

  // 3–4. Solicitudes abiertas sin ofertas (feed del tutor con "posible coincidencia").
  await createRequest("mateo", { career: 1, subject: "Programación", topic: "Recursividad y arreglos 2D", at: bogota(2, 14), minutes: 90 });
  await createRequest("valeria", { career: 1, subject: "Bases de datos I", topic: "Consultas JOIN y subconsultas", at: bogota(3, 9), minutes: 120 });

  // 5. Matemáticas: alerta para Pedro.
  await createRequest("daniela", { career: 4, subject: "Álgebra Lineal", topic: "Valores y vectores propios", at: bogota(1, 16), minutes: 60 });

  // 6. Mateo · confirmada con Andrés como tutor ("COMO TUTOR" en Mis tutorías de Andrés).
  const r6 = await createRequest("mateo", { career: 1, subject: "Programación", topic: "Arreglos y funciones", at: bogota(3, 9), minutes: 60 });
  await choose("mateo", await offer("andres", r6, 20000));

  // 7. Andrés también pide tutoría (rol "ambos"); Carlos es el único tutor de semestre mayor.
  await createRequest("andres", { career: 1, subject: "Inteligencia Artificial", topic: "Redes neuronales", at: bogota(4, 11), minutes: 90 });

  // 8–9. Historial: sesiones completadas (contador de tutorías del tutor).
  const r8 = await createRequest("valeria", { career: 1, subject: "Cálculo Diferencial", topic: "Límites", at: bogota(5, 10), minutes: 60 });
  await completeInPast(await choose("valeria", await offer("carlos", r8, 25000)), r8, 6);
  const r9 = await createRequest("mateo", { career: 1, subject: "Bases de Datos I", topic: "Normalización (1FN–3FN)", at: bogota(5, 15), minutes: 90 });
  await completeInPast(await choose("mateo", await offer("andres", r9, 20000)), r9, 3);

  console.log("✔ 9 solicitudes, 4 sesiones (2 confirmadas, 2 completadas), invitaciones y avisos");
}

async function summary() {
  const [{ count: alerts }, { count: matches }] = await Promise.all([
    admin.from("notifications").select("*", { count: "exact", head: true }).eq("type", "nueva_solicitud"),
    admin.from("notifications").select("*", { count: "exact", head: true }).eq("type", "nueva_solicitud").eq("possible_match", true),
  ]);
  console.log(`✔ ${alerts} alertas a tutores (${matches} con posible coincidencia)`);
  console.log("\nCuentas de ejemplo (contraseña: SEED_USER_PASSWORD de .env.local):");
  for (const user of USERS) console.log(`  ${emailOf(user.key).padEnd(24)} ${user.note}`);
}

async function main() {
  console.log(`Proyecto: ${new URL(url).host}`);
  await clean();
  if (CLEAN_ONLY) {
    check("quitar dominio de prueba", await admin.from("allowed_email_domains").delete().eq("domain", DEMO_DOMAIN));
    console.log(`✔ dominio ${DEMO_DOMAIN} quitado de los dominios permitidos`);
    return;
  }
  check("permitir dominio de prueba", await admin.from("allowed_email_domains").upsert({ domain: DEMO_DOMAIN }));
  await createUsers();
  await createActivity();
  await summary();
}

main()
  .then(() => Promise.all([...sessions.values()].map((client) => client.auth.signOut())))
  .catch((error: unknown) => {
    console.error(`\n✘ ${error instanceof Error ? error.message : String(error)}`);
    process.exit(1);
  });
