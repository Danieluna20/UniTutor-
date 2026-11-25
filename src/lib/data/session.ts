import "server-only";
import type { MyProfile } from "@/lib/auth/session";
import { createClient } from "@/lib/supabase/server";

/** Detalle de una sesión para el tutor, el organizador o un invitado. */
export async function getSessionDetail(sessionId: string, profile: MyProfile) {
  const supabase = await createClient();
  const { data: session, error } = await supabase
    .from("sessions")
    .select(
      `id, request_id, tutor_id, student_id, hourly_rate, duration_minutes, total_cost, scheduled_at, location, status, completed_at,
       tutor:profiles!sessions_tutor_id_fkey ( id, full_name, career_id, semester ),
       student:profiles!sessions_student_id_fkey ( id, full_name, career_id, semester ),
       request:requests!sessions_request_id_fkey ( id, subject_text, topic, description, participant_count, career_id )`,
    )
    .eq("id", sessionId)
    .maybeSingle();
  if (error) throw new Error(`No se pudo cargar la sesión: ${error.message}`);
  if (!session?.request) return null;

  const [participants, contacts, stats] = await Promise.all([
    supabase
      .from("session_participants")
      .select("id, user_id, email, status, is_organizer, profile:profiles!session_participants_user_id_fkey ( full_name )")
      .eq("request_id", session.request_id)
      .order("created_at"),
    session.status === "confirmada"
      ? supabase.rpc("get_session_contacts", { p_session_id: sessionId })
      : Promise.resolve({ data: [] as { user_id: string; full_name: string; phone: string; is_tutor: boolean }[] }),
    supabase.rpc("get_tutor_stats", { p_tutor_ids: [session.tutor_id] }),
  ]);

  const isTutor = session.tutor_id === profile.id;
  const isOrganizer = session.student_id === profile.id;
  const me = (participants.data ?? []).find((p) => p.user_id === profile.id) ?? null;
  if (!isTutor && !me) return null;

  return {
    session,
    request: session.request,
    participants: (participants.data ?? []).filter((p) => p.status !== "rechazado"),
    contacts: contacts.data ?? [],
    tutorCompleted: Number(stats.data?.[0]?.completed_sessions ?? 0),
    isTutor,
    isOrganizer,
    me,
  };
}

export type SessionDetail = NonNullable<Awaited<ReturnType<typeof getSessionDetail>>>;
