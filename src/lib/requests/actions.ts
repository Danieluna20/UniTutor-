"use server";

import { redirect } from "next/navigation";
import { after } from "next/server";
import { dbErrorMessage, requireUser } from "@/lib/actions-common";
import { sendInviteEmail, sendRequestAlertEmails } from "@/lib/email/notifications";
import { fieldErrorsOf, type FormState } from "@/lib/forms/form-state";
import { fromBogotaInputs } from "@/lib/format";
import { requestOrigin } from "@/lib/request-origin";
import { inviteEmail, requestInput, requestSchema } from "./validation";

export async function createRequest(_prev: FormState, formData: FormData): Promise<FormState> {
  const input = requestInput(formData);
  const values: Record<string, string> = {
    career_id: String(input.career_id ?? ""),
    subject_text: String(input.subject_text ?? ""),
    topic: String(input.topic ?? ""),
    description: String(input.description ?? ""),
    date: String(input.date ?? ""),
    time: String(input.time ?? ""),
    duration_minutes: String(input.duration_minutes ?? ""),
    invites: input.invites.join(","),
  };

  const parsed = requestSchema.safeParse(input);
  if (!parsed.success) return { status: "error", fieldErrors: fieldErrorsOf(parsed.error), values };

  const { supabase, userId, email } = await requireUser();
  const data = parsed.data;
  if (data.invites.includes(email)) {
    return { status: "error", fieldErrors: { invites: "No puedes invitarte a ti mismo." }, values };
  }

  const { data: request, error } = await supabase
    .from("requests")
    .insert({
      student_id: userId,
      career_id: data.career_id,
      subject_text: data.subject_text,
      topic: data.topic,
      description: data.description ?? null,
      scheduled_at: fromBogotaInputs(data.date, data.time),
      duration_minutes: data.duration_minutes,
    })
    .select("id")
    .single();
  if (error) return { status: "error", message: dbErrorMessage(error), values };

  // El trigger de la base ya creó las alertas en la app. Ahora los amigos.
  let failed = 0;
  const withoutAccount: string[] = [];
  for (const invite of data.invites) {
    const { data: rows, error: inviteError } = await supabase.rpc("invite_participant", { p_request_id: request.id, p_email: invite });
    if (inviteError) failed++;
    else if (rows?.[0] && !rows[0].is_registered) withoutAccount.push(invite);
  }

  // Correos después de responder, para no hacer esperar a la persona.
  const origin = await requestOrigin();
  const { data: me } = await supabase.from("profiles").select("full_name").eq("id", userId).single();
  after(async () => {
    await sendRequestAlertEmails(request.id, origin);
    for (const friend of withoutAccount) await sendInviteEmail(friend, me?.full_name ?? "Un compañero", data.subject_text, origin);
  });

  redirect(`/solicitudes/${request.id}?publicada=1${failed ? `&fallidas=${failed}` : ""}`);
}

export async function cancelRequest(requestId: string): Promise<FormState> {
  const { supabase } = await requireUser();
  const { error } = await supabase.rpc("cancel_request", { p_request_id: requestId });
  if (error) return { status: "error", message: dbErrorMessage(error) };
  redirect(`/solicitudes/${requestId}`);
}

export async function respondInvitation(requestId: string, participantId: string, accept: boolean): Promise<FormState> {
  const { supabase } = await requireUser();
  const { error } = await supabase.rpc("respond_invitation", { p_participant_id: participantId, p_accept: accept });
  if (error) return { status: "error", message: dbErrorMessage(error) };
  redirect(accept ? `/solicitudes/${requestId}` : "/inicio");
}

/** El estudiante elige la oferta de un tutor: nace la sesión confirmada. */
export async function acceptOffer(offerId: string): Promise<FormState> {
  const { supabase } = await requireUser();
  const { data: sessionId, error } = await supabase.rpc("accept_offer", { p_offer_id: offerId });
  if (error || !sessionId) return { status: "error", message: error ? dbErrorMessage(error) : "No se pudo confirmar." };
  redirect(`/sesiones/${sessionId}?confirmada=1`);
}

/** Invitar a más amigos (desde la solicitud o la sesión confirmada). */
export async function inviteFriend(requestId: string, _prev: FormState, formData: FormData): Promise<FormState> {
  const parsed = inviteEmail.safeParse(formData.get("email"));
  const values = { email: String(formData.get("email") ?? "") };
  if (!parsed.success) return { status: "error", fieldErrors: { email: parsed.error.issues[0]?.message }, values };

  const { supabase, userId, email } = await requireUser();
  if (parsed.data === email) return { status: "error", fieldErrors: { email: "No puedes invitarte a ti mismo." }, values };

  const { data: rows, error } = await supabase.rpc("invite_participant", { p_request_id: requestId, p_email: parsed.data });
  if (error) return { status: "error", fieldErrors: { email: dbErrorMessage(error) }, values };

  if (rows?.[0] && !rows[0].is_registered) {
    const origin = await requestOrigin();
    const [{ data: me }, { data: request }] = await Promise.all([
      supabase.from("profiles").select("full_name").eq("id", userId).single(),
      supabase.from("requests").select("subject_text").eq("id", requestId).single(),
    ]);
    after(() => sendInviteEmail(parsed.data, me?.full_name ?? "Un compañero", request?.subject_text ?? "una asignatura", origin));
  }
  return { status: "success", message: "Invitación enviada." };
}
