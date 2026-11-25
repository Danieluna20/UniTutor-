import "server-only";
import type { MyProfile } from "@/lib/auth/session";
import { createClient } from "@/lib/supabase/server";

/** Una tutoría sigue en "próximas" hasta 2 horas después de su inicio. */
const GRACE_MS = 2 * 3_600_000;

const MY_ROWS = `
  id, status, is_organizer,
  request:requests!session_participants_request_id_fkey (
    id, subject_text, topic, scheduled_at, duration_minutes, participant_count, status, student_id,
    offers ( status ),
    session:sessions!sessions_request_id_fkey (
      id, status, location, hourly_rate, scheduled_at,
      tutor:profiles!sessions_tutor_id_fkey ( id, full_name )
    )
  )
`;

async function myParticipations(profileId: string) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("session_participants")
    .select(MY_ROWS)
    .eq("user_id", profileId)
    .neq("status", "rechazado");
  if (error) throw new Error(`No se pudieron cargar tus tutorías: ${error.message}`);
  return (data ?? []).filter((row) => row.request !== null).map((row) => ({ ...row, request: row.request! }));
}

export type Participation = Awaited<ReturnType<typeof myParticipations>>[number];

export function pendingOffers(request: Participation["request"]) {
  return request.offers.filter((offer) => offer.status === "pendiente").length;
}

export function isUpcoming(scheduledAt: string, now: number) {
  return new Date(scheduledAt).getTime() > now - GRACE_MS;
}

async function unreadCount(profileId: string) {
  const supabase = await createClient();
  const { count } = await supabase
    .from("notifications")
    .select("id", { count: "exact", head: true })
    .eq("user_id", profileId)
    .is("read_at", null);
  return count ?? 0;
}

async function tutorStats(tutorIds: string[]) {
  if (tutorIds.length === 0) return new Map<string, number>();
  const supabase = await createClient();
  const { data } = await supabase.rpc("get_tutor_stats", { p_tutor_ids: tutorIds });
  return new Map((data ?? []).map((row) => [row.tutor_id, Number(row.completed_sessions)]));
}

/** Datos de la pantalla "Inicio del estudiante". */
export async function getStudentHome(profile: MyProfile) {
  const supabase = await createClient();
  const [rows, unread, popular] = await Promise.all([
    myParticipations(profile.id),
    unreadCount(profile.id),
    supabase.rpc("popular_subjects", { p_career_id: profile.career_id, p_limit: 6 }),
  ]);
  const now = Date.now();

  const activeRequests = rows
    .filter(
      (row) =>
        row.is_organizer &&
        (row.request.status === "abierta" || row.request.status === "asignada") &&
        isUpcoming(row.request.scheduled_at, now),
    )
    .map((row) => row.request)
    .sort((a, b) => a.scheduled_at.localeCompare(b.scheduled_at));

  const upcomingSessions = rows
    .filter(
      (row) =>
        (row.is_organizer || row.status === "aceptado") &&
        row.request.session?.status === "confirmada" &&
        isUpcoming(row.request.session.scheduled_at, now),
    )
    .map((row) => ({ ...row.request.session!, request: row.request }))
    .sort((a, b) => a.scheduled_at.localeCompare(b.scheduled_at));

  const invitations = rows
    .filter((row) => !row.is_organizer && row.status === "pendiente" && row.request.status !== "cancelada" && isUpcoming(row.request.scheduled_at, now))
    .map((row) => row.request);

  const stats = await tutorStats([...new Set(upcomingSessions.map((s) => s.tutor?.id).filter((id): id is string => Boolean(id)))]);

  return {
    activeRequests,
    upcomingSessions: upcomingSessions.map((session) => ({
      ...session,
      tutorCompleted: session.tutor ? (stats.get(session.tutor.id) ?? 0) : 0,
    })),
    invitations,
    unread,
    popularSubjects: (popular.data ?? []).map((row) => row.subject),
  };
}

/** Datos de "Mis tutorías": como estudiante (organizador o invitado) y como tutor. */
export async function getMyTutorias(profile: MyProfile) {
  const supabase = await createClient();
  const [rows, tutorSessions] = await Promise.all([
    myParticipations(profile.id),
    supabase
      .from("sessions")
      .select(
        `id, status, scheduled_at, duration_minutes, location, total_cost,
         request:requests!sessions_request_id_fkey ( id, subject_text, topic, participant_count ),
         student:profiles!sessions_student_id_fkey ( full_name )`,
      )
      .eq("tutor_id", profile.id),
  ]);
  if (tutorSessions.error) throw new Error(`No se pudieron cargar tus tutorías: ${tutorSessions.error.message}`);
  const now = Date.now();

  type Item = {
    key: string;
    href: string;
    subject: string;
    topic: string;
    scheduledAt: string;
    durationMinutes: number;
    people: number;
    asTutor: boolean;
    state: "buscando" | "ofertas" | "confirmada" | "completada" | "cancelada" | "invitacion" | "vencida";
    pendingOffers: number;
    counterpart: string | null;
    location: string | null;
    amount: number | null;
  };

  const items: Item[] = [];

  for (const row of rows) {
    const request = row.request;
    const session = request.session;
    const offers = pendingOffers(request);
    let state: Item["state"];
    if (request.status === "cancelada" || session?.status === "cancelada") state = "cancelada";
    else if (session?.status === "completada") state = "completada";
    else if (!row.is_organizer && row.status === "pendiente") state = "invitacion";
    else if (session?.status === "confirmada") state = "confirmada";
    else if (!isUpcoming(request.scheduled_at, now)) state = "vencida";
    else state = offers > 0 ? "ofertas" : "buscando";

    items.push({
      key: `p-${row.id}`,
      href: session && session.status !== "cancelada" ? `/sesiones/${session.id}` : `/solicitudes/${request.id}`,
      subject: request.subject_text,
      topic: request.topic,
      scheduledAt: session?.scheduled_at ?? request.scheduled_at,
      durationMinutes: request.duration_minutes,
      people: request.participant_count,
      asTutor: false,
      state,
      pendingOffers: offers,
      counterpart: session?.tutor?.full_name ?? null,
      location: session?.location ?? null,
      amount: null,
    });
  }

  for (const session of tutorSessions.data ?? []) {
    if (!session.request) continue;
    items.push({
      key: `t-${session.id}`,
      href: `/sesiones/${session.id}`,
      subject: session.request.subject_text,
      topic: session.request.topic,
      scheduledAt: session.scheduled_at,
      durationMinutes: session.duration_minutes,
      people: session.request.participant_count,
      asTutor: true,
      state: session.status === "confirmada" ? (isUpcoming(session.scheduled_at, now) ? "confirmada" : "vencida") : session.status,
      pendingOffers: 0,
      counterpart: session.student?.full_name ?? null,
      location: session.location,
      amount: session.total_cost,
    });
  }

  const upcomingStates: Item["state"][] = ["buscando", "ofertas", "confirmada", "invitacion"];
  const upcoming = items
    .filter((item) => upcomingStates.includes(item.state))
    .sort((a, b) => a.scheduledAt.localeCompare(b.scheduledAt));
  const history = items
    .filter((item) => !upcomingStates.includes(item.state))
    .sort((a, b) => b.scheduledAt.localeCompare(a.scheduledAt));

  return { upcoming, history };
}

export type TutoriaItem = Awaited<ReturnType<typeof getMyTutorias>>["upcoming"][number];

/** Detalle de una solicitud para el organizador o un invitado. */
export async function getRequestDetail(requestId: string, profileId: string) {
  const supabase = await createClient();
  const [request, participants, alerts] = await Promise.all([
    supabase
      .from("requests")
      .select(
        `id, student_id, career_id, subject_text, topic, description, scheduled_at, duration_minutes,
         participant_count, status, created_at,
         offers ( id, status, hourly_rate, created_at, tutor:profiles!offers_tutor_id_fkey ( id, full_name, career_id, semester ) ),
         session:sessions!sessions_request_id_fkey (
           id, status, location, hourly_rate, total_cost,
           tutor:profiles!sessions_tutor_id_fkey ( full_name )
         )`,
      )
      .eq("id", requestId)
      .maybeSingle(),
    supabase
      .from("session_participants")
      .select("id, user_id, email, status, is_organizer, profile:profiles!session_participants_user_id_fkey ( full_name )")
      .eq("request_id", requestId)
      .order("created_at"),
    supabase.rpc("request_alert_count", { p_request_id: requestId }),
  ]);

  if (request.error) throw new Error(`No se pudo cargar la solicitud: ${request.error.message}`);
  if (!request.data) return null;
  const me = (participants.data ?? []).find((p) => p.user_id === profileId) ?? null;
  // Esta vista es para el lado estudiante; los tutores tienen la suya (Fase 4).
  if (!me) return null;

  const offers = request.data.offers.filter((offer) => offer.status === "pendiente" && offer.tutor);
  const tutorIds = offers.map((offer) => offer.tutor!.id);
  const [stats, subjects] = await Promise.all([
    tutorStats(tutorIds),
    tutorIds.length ? supabase.from("tutor_subjects").select("tutor_id, name").in("tutor_id", tutorIds) : Promise.resolve({ data: [] }),
  ]);

  return {
    request: request.data,
    participants: participants.data ?? [],
    me,
    isOrganizer: request.data.student_id === profileId,
    alertCount: alerts.data ?? 0,
    pendingOffers: offers.length,
    offers: offers
      .map((offer) => ({
        id: offer.id,
        hourlyRate: offer.hourly_rate,
        tutor: offer.tutor!,
        completed: stats.get(offer.tutor!.id) ?? 0,
        subjects: (subjects.data ?? []).filter((s) => s.tutor_id === offer.tutor!.id).map((s) => s.name),
      }))
      .sort((a, b) => a.hourlyRate - b.hourlyRate),
  };
}

export type RequestDetail = NonNullable<Awaited<ReturnType<typeof getRequestDetail>>>;
