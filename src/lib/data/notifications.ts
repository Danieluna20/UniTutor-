import "server-only";
import type { Database } from "@/lib/supabase/database.types";
import { createClient } from "@/lib/supabase/server";

type NotificationType = Database["public"]["Enums"]["notification_type"];

export async function getNotifications(profileId: string) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("notifications")
    .select("id, type, title, body, possible_match, read_at, created_at, request_id, session_id")
    .eq("user_id", profileId)
    .order("created_at", { ascending: false })
    .limit(60);
  if (error) throw new Error(`No se pudieron cargar los avisos: ${error.message}`);
  return data ?? [];
}

/** A dónde lleva cada aviso. */
export function notificationHref(n: { type: NotificationType; request_id: string | null; session_id: string | null }) {
  switch (n.type) {
    case "nueva_solicitud":
      return n.request_id ? `/inicio/tutor/solicitudes/${n.request_id}` : "/inicio/tutor";
    case "oferta_aceptada":
    case "sesion_confirmada":
    case "lugar_actualizado":
    case "sesion_cancelada":
      return n.session_id ? `/sesiones/${n.session_id}` : "/tutorias";
    case "oferta_no_elegida":
      return "/inicio/tutor";
    case "solicitud_cancelada":
      return "/tutorias";
    case "nueva_oferta":
    case "invitacion":
    case "invitacion_respondida":
      return n.request_id ? `/solicitudes/${n.request_id}` : "/inicio";
  }
}
