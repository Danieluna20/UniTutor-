import "server-only";
import type { MyProfile } from "@/lib/auth/session";
import { subjectsMatch } from "@/lib/subjects";
import { createClient } from "@/lib/supabase/server";

const ALERT_FIELDS = `
  id, possible_match, read_at, created_at,
  request:requests!notifications_request_id_fkey (
    id, subject_text, topic, description, scheduled_at, duration_minutes, participant_count, status, career_id,
    student:profiles!requests_student_id_fkey ( id, full_name, semester, career_id ),
    offers ( id, status, hourly_rate )
  )
`;

/** Datos de "Inicio tutor": solicitudes para ti, asignaturas y próximas tutorías. */
export async function getTutorHome(profile: MyProfile) {
  const supabase = await createClient();
  const [alerts, subjects, sessions, unread] = await Promise.all([
    supabase
      .from("notifications")
      .select(ALERT_FIELDS)
      .eq("user_id", profile.id)
      .eq("type", "nueva_solicitud")
      .order("created_at", { ascending: false })
      .limit(60),
    supabase.from("tutor_subjects").select("id, name").eq("tutor_id", profile.id).order("created_at"),
    supabase
      .from("sessions")
      .select(
        `id, scheduled_at, duration_minutes, location, total_cost,
         request:requests!sessions_request_id_fkey ( subject_text, topic, participant_count ),
         student:profiles!sessions_student_id_fkey ( full_name )`,
      )
      .eq("tutor_id", profile.id)
      .eq("status", "confirmada")
      .order("scheduled_at"),
    supabase.from("notifications").select("id", { count: "exact", head: true }).eq("user_id", profile.id).is("read_at", null),
  ]);
  if (alerts.error) throw new Error(`No se pudieron cargar las solicitudes: ${alerts.error.message}`);

  const now = Date.now();
  const mySubjects = subjects.data ?? [];
  const requests = (alerts.data ?? [])
    .filter((alert) => alert.request && alert.request.status === "abierta" && new Date(alert.request.scheduled_at).getTime() > now)
    .map((alert) => {
      const request = alert.request!;
      const myOffer = request.offers[0] ?? null;
      return {
        notificationId: alert.id,
        possibleMatch: alert.possible_match,
        unread: alert.read_at === null,
        ...request,
        myOffer: myOffer && myOffer.status !== "retirada" ? myOffer : null,
        matchingSubjects: mySubjects.filter((s) => subjectsMatch(s.name, request.subject_text)).map((s) => s.name),
      };
    })
    .sort((a, b) => Number(b.possibleMatch) - Number(a.possibleMatch) || a.scheduled_at.localeCompare(b.scheduled_at));

  return {
    requests,
    subjects: mySubjects,
    upcoming: (sessions.data ?? []).filter((s) => new Date(s.scheduled_at).getTime() > now - 2 * 3_600_000),
    unread: unread.count ?? 0,
  };
}

export type TutorRequest = Awaited<ReturnType<typeof getTutorHome>>["requests"][number];

/** Detalle de una solicitud para un tutor que recibió la alerta. */
export async function getTutorRequest(requestId: string, profile: MyProfile) {
  const supabase = await createClient();
  const { data: alert, error } = await supabase
    .from("notifications")
    .select(ALERT_FIELDS)
    .eq("user_id", profile.id)
    .eq("type", "nueva_solicitud")
    .eq("request_id", requestId)
    .maybeSingle();
  if (error) throw new Error(`No se pudo cargar la solicitud: ${error.message}`);
  if (!alert?.request) return null;

  if (alert.read_at === null) {
    await supabase.from("notifications").update({ read_at: new Date().toISOString() }).eq("id", alert.id);
  }
  const { data: session } = await supabase.from("sessions").select("id, tutor_id").eq("request_id", requestId).maybeSingle();

  return {
    ...alert.request,
    possibleMatch: alert.possible_match,
    myOffer: alert.request.offers[0] ?? null,
    mySessionId: session?.tutor_id === profile.id ? session.id : null,
  };
}

export type TutorRequestDetail = NonNullable<Awaited<ReturnType<typeof getTutorRequest>>>;
