import "server-only";
import { formatDayTime } from "@/lib/format";
import { createAdminClient } from "@/lib/supabase/admin";
import { mailLayout, sendMail } from "./send";

/**
 * Envía por correo las alertas de una solicitud nueva a los tutores que la
 * recibieron en la app (las crea el trigger de la base). Marca email_sent_at
 * para no repetir envíos.
 */
export async function sendRequestAlertEmails(requestId: string, origin: string) {
  const admin = createAdminClient();
  const { data: alerts, error } = await admin
    .from("notifications")
    .select(
      `id, possible_match,
       tutor:profiles!notifications_user_id_fkey ( email, full_name ),
       request:requests!notifications_request_id_fkey ( subject_text, topic, scheduled_at, participant_count )`,
    )
    .eq("request_id", requestId)
    .eq("type", "nueva_solicitud")
    .is("email_sent_at", null);
  if (error) {
    console.error("No se pudieron leer las alertas para enviar correos:", error.message);
    return;
  }

  for (const alert of alerts ?? []) {
    if (!alert.tutor || !alert.request) continue;
    const { subject_text, topic, scheduled_at, participant_count } = alert.request;
    const { html, text } = mailLayout({
      title: `Nueva solicitud: ${subject_text}`,
      lines: [
        `Hola ${alert.tutor.full_name.split(" ")[0]}, un estudiante de tu carrera necesita ayuda.`,
        `Tema: ${topic}`,
        `Fecha preferida: ${formatDayTime(scheduled_at)} · ${participant_count > 1 ? `${participant_count} personas` : "individual"}`,
        ...(alert.possible_match ? ["Posible coincidencia con las asignaturas que declaraste."] : []),
        "Si puedes darla, acepta la solicitud y fija tu tarifa por hora.",
      ],
      cta: { label: "Ver solicitud", href: `${origin}/inicio/tutor/solicitudes/${requestId}` },
    });
    const sent = await sendMail({ to: alert.tutor.email, subject: `Nueva solicitud de tutoría: ${subject_text}`, html, text });
    if (sent) await admin.from("notifications").update({ email_sent_at: new Date().toISOString() }).eq("id", alert.id);
  }
}

/** Invita por correo a un amigo que todavía no tiene cuenta en UniTutor. */
export async function sendInviteEmail(email: string, organizerName: string, subject: string, origin: string) {
  const { html, text } = mailLayout({
    title: "Te invitaron a una tutoría",
    lines: [
      `${organizerName} te invitó a una tutoría de ${subject} en UniTutor para estudiar en grupo y dividir el costo del tutor.`,
      "Crea tu cuenta con este mismo correo institucional y la invitación aparecerá en tu inicio.",
    ],
    cta: { label: "Crear mi cuenta", href: `${origin}/registro` },
  });
  await sendMail({ to: email, subject: `${organizerName} te invitó a una tutoría en UniTutor`, html, text });
}
