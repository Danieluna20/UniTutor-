"use server";

import { redirect } from "next/navigation";
import { fieldErrorsOf, type FormState } from "@/lib/forms/form-state";
import { fromBogotaInputs } from "@/lib/format";
import { createClient } from "@/lib/supabase/server";
import { requestInput, requestSchema } from "./validation";

type DbError = { code?: string; message: string };

/** Los triggers y funciones de la base lanzan mensajes en español (código P0001). */
function dbErrorMessage(error: DbError) {
  if (error.code === "P0001") return error.message;
  if (error.code === "23514") return "Algún dato no cumple las reglas. Revisa el formulario.";
  return "No pudimos guardar los cambios. Revisa tu conexión e inténtalo de nuevo.";
}

async function requireUser() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  if (!data?.claims) redirect("/login");
  return { supabase, userId: data.claims.sub, email: String(data.claims.email ?? "").toLowerCase() };
}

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

  // El trigger de la base ya generó las alertas a los tutores. Ahora los amigos.
  let failed = 0;
  for (const invite of data.invites) {
    const { error: inviteError } = await supabase.rpc("invite_participant", { p_request_id: request.id, p_email: invite });
    if (inviteError) failed++;
  }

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
