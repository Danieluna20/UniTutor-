"use server";

import { redirect } from "next/navigation";
import { requestOrigin } from "@/lib/request-origin";
import { createClient } from "@/lib/supabase/server";
import { authErrorMessage } from "./errors";
import {
  emailOnlySchema,
  fieldErrorsOf,
  loginSchema,
  newPasswordSchema,
  registerSchema,
  safeNextPath,
  type FormState,
} from "./validation";

const text = (formData: FormData, key: string) => String(formData.get(key) ?? "");

export async function signIn(_prev: FormState, formData: FormData): Promise<FormState> {
  const values = { email: text(formData, "email") };
  const parsed = loginSchema.safeParse({ email: values.email, password: text(formData, "password") });
  if (!parsed.success) return { status: "error", fieldErrors: fieldErrorsOf(parsed.error), values };

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword(parsed.data);
  if (error) return { status: "error", message: authErrorMessage(error), code: error.code, values };

  redirect(safeNextPath(formData.get("next")));
}

export async function signUp(_prev: FormState, formData: FormData): Promise<FormState> {
  const values = {
    full_name: text(formData, "full_name"),
    email: text(formData, "email"),
    career_id: text(formData, "career_id"),
    semester: text(formData, "semester"),
    role: text(formData, "role"),
  };
  const parsed = registerSchema.safeParse({
    ...values,
    password: text(formData, "password"),
    password_confirm: text(formData, "password_confirm"),
  });
  if (!parsed.success) return { status: "error", fieldErrors: fieldErrorsOf(parsed.error), values };

  const { email, password, full_name, career_id, semester, role } = parsed.data;
  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      emailRedirectTo: `${await requestOrigin()}/auth/confirm`,
      // El trigger handle_new_user crea el perfil con estos datos.
      data: { full_name, career_id, semester, role },
    },
  });
  if (error) return { status: "error", message: authErrorMessage(error), code: error.code, values };

  // Si el proyecto no exige confirmar el correo, la sesión ya está abierta.
  redirect(data.session ? "/inicio" : "/registro/confirmar");
}

export async function resendConfirmation(_prev: FormState, formData: FormData): Promise<FormState> {
  const values = { email: text(formData, "email") };
  const parsed = emailOnlySchema.safeParse(values);
  if (!parsed.success) return { status: "error", fieldErrors: fieldErrorsOf(parsed.error), values };

  const supabase = await createClient();
  const { error } = await supabase.auth.resend({
    type: "signup",
    email: parsed.data.email,
    options: { emailRedirectTo: `${await requestOrigin()}/auth/confirm` },
  });
  if (error) return { status: "error", message: authErrorMessage(error), code: error.code, values };
  return { status: "success", message: "Listo. Si la cuenta está pendiente de confirmar, te llegará un correo nuevo.", values };
}

export async function requestPasswordReset(_prev: FormState, formData: FormData): Promise<FormState> {
  const values = { email: text(formData, "email") };
  const parsed = emailOnlySchema.safeParse(values);
  if (!parsed.success) return { status: "error", fieldErrors: fieldErrorsOf(parsed.error), values };

  const supabase = await createClient();
  const { error } = await supabase.auth.resetPasswordForEmail(parsed.data.email, {
    redirectTo: `${await requestOrigin()}/auth/confirm`,
  });
  // Mismo mensaje exista o no la cuenta, para no revelar qué correos están registrados.
  if (error && error.code !== "user_not_found") {
    return { status: "error", message: authErrorMessage(error), code: error.code, values };
  }
  return {
    status: "success",
    message: "Si hay una cuenta con ese correo, te enviamos un enlace para crear una contraseña nueva. Revisa también el spam.",
    values,
  };
}

export async function updatePassword(_prev: FormState, formData: FormData): Promise<FormState> {
  const parsed = newPasswordSchema.safeParse({
    password: text(formData, "password"),
    password_confirm: text(formData, "password_confirm"),
  });
  if (!parsed.success) return { status: "error", fieldErrors: fieldErrorsOf(parsed.error) };

  const supabase = await createClient();
  const { data: claims } = await supabase.auth.getClaims();
  if (!claims) return { status: "error", message: "El enlace venció. Pide uno nuevo desde “¿Olvidaste la contraseña?”." };

  const { error } = await supabase.auth.updateUser({ password: parsed.data.password });
  if (error) return { status: "error", message: authErrorMessage(error), code: error.code };

  redirect("/inicio");
}

export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/login");
}
