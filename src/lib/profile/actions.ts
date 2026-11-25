"use server";

import { redirect } from "next/navigation";
import { dbErrorMessage, requireUser } from "@/lib/actions-common";
import { fieldErrorsOf, type FormState } from "@/lib/forms/form-state";
import { parseRate, rateSchema } from "@/lib/tutor/validation";
import { normalizePhone, profileSchema, subjectSchema } from "./validation";

export async function updateProfile(_prev: FormState, formData: FormData): Promise<FormState> {
  const values = {
    full_name: String(formData.get("full_name") ?? ""),
    career_id: String(formData.get("career_id") ?? ""),
    semester: String(formData.get("semester") ?? ""),
    role: String(formData.get("role") ?? ""),
  };
  const parsed = profileSchema.safeParse(values);
  if (!parsed.success) return { status: "error", fieldErrors: fieldErrorsOf(parsed.error), values };

  const { supabase, userId } = await requireUser();
  const { error } = await supabase.from("profiles").update(parsed.data).eq("id", userId);
  if (error) return { status: "error", message: dbErrorMessage(error), values };
  return { status: "success", message: "Datos guardados.", values };
}

export async function updatePhone(_prev: FormState, formData: FormData): Promise<FormState> {
  const raw = String(formData.get("phone") ?? "");
  const phone = normalizePhone(raw);
  if (!phone.ok) return { status: "error", fieldErrors: { phone: phone.error }, values: { phone: raw } };

  const { supabase, userId } = await requireUser();
  const { error } = await supabase.from("profiles").update({ phone: phone.value }).eq("id", userId);
  if (error) return { status: "error", fieldErrors: { phone: dbErrorMessage(error) }, values: { phone: raw } };
  return { status: "success", message: phone.value ? "WhatsApp guardado." : "Quitaste tu WhatsApp.", values: { phone: raw } };
}

export async function updateRate(_prev: FormState, formData: FormData): Promise<FormState> {
  const raw = String(formData.get("hourly_rate") ?? "");
  const parsed = rateSchema.safeParse(parseRate(raw));
  if (!parsed.success) return { status: "error", fieldErrors: { hourly_rate: parsed.error.issues[0]?.message }, values: { hourly_rate: raw } };

  const { supabase, userId } = await requireUser();
  const { error } = await supabase.from("profiles").update({ hourly_rate: parsed.data }).eq("id", userId);
  if (error) return { status: "error", fieldErrors: { hourly_rate: dbErrorMessage(error) }, values: { hourly_rate: raw } };
  return { status: "success", message: "Tarifa guardada.", values: { hourly_rate: raw } };
}

export async function addSubject(_prev: FormState, formData: FormData): Promise<FormState> {
  const parsed = subjectSchema.safeParse(formData.get("name"));
  if (!parsed.success) return { status: "error", fieldErrors: { name: parsed.error.issues[0]?.message } };

  const { supabase, userId } = await requireUser();
  const { error } = await supabase.from("tutor_subjects").insert({ tutor_id: userId, name: parsed.data });
  if (error) {
    const message = error.code === "23505" ? "Ya tienes esa asignatura." : error.code === "42501" ? "Activa el rol de tutor para declarar asignaturas." : dbErrorMessage(error);
    return { status: "error", fieldErrors: { name: message }, values: { name: parsed.data } };
  }
  redirect("/perfil#tutor");
}

export async function removeSubject(subjectId: number): Promise<FormState> {
  const { supabase } = await requireUser();
  const { error } = await supabase.from("tutor_subjects").delete().eq("id", subjectId);
  if (error) return { status: "error", message: dbErrorMessage(error) };
  redirect("/perfil#tutor");
}
