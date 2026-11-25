"use server";

import { redirect } from "next/navigation";
import { dbErrorMessage, requireUser } from "@/lib/actions-common";
import type { FormState } from "@/lib/forms/form-state";

export async function setLocation(sessionId: string, location: string): Promise<FormState> {
  const value = location.trim().replace(/\s+/g, " ");
  if (value.length < 3 || value.length > 120) {
    return { status: "error", message: "Escribe un lugar de 3 a 120 caracteres." };
  }
  const { supabase } = await requireUser();
  const { error } = await supabase.rpc("set_session_location", { p_session_id: sessionId, p_location: value });
  if (error) return { status: "error", message: dbErrorMessage(error) };
  redirect(`/sesiones/${sessionId}`);
}

export async function cancelSession(sessionId: string): Promise<FormState> {
  const { supabase } = await requireUser();
  const { error } = await supabase.rpc("cancel_session", { p_session_id: sessionId });
  if (error) return { status: "error", message: dbErrorMessage(error) };
  redirect(`/sesiones/${sessionId}`);
}

export async function completeSession(sessionId: string): Promise<FormState> {
  const { supabase } = await requireUser();
  const { error } = await supabase.rpc("complete_session", { p_session_id: sessionId });
  if (error) return { status: "error", message: dbErrorMessage(error) };
  redirect(`/sesiones/${sessionId}`);
}
