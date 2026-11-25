"use client";

import { useActionState } from "react";
import { InlineAlert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { SelectField, TextField } from "@/components/ui/field";
import { PasswordField } from "@/components/ui/password-field";
import { signUp } from "@/lib/auth/actions";
import { useFieldErrors } from "@/lib/forms/use-field-errors";
import { MAIN_EMAIL_DOMAIN, ROLES, SEMESTERS, initialFormState, registerSchema } from "@/lib/auth/validation";
import { CAREERS } from "@/lib/careers";

export const PENDING_EMAIL_KEY = "unitutor:correo-pendiente";

export function RegisterForm() {
  const [state, formAction, pending] = useActionState(signUp, initialFormState);
  const { errorFor, onSubmit, onChange } = useFieldErrors(registerSchema, state);
  const values = state.values ?? {};

  return (
    <form
      action={formAction}
      onSubmit={(event) => {
        onSubmit(event);
        if (event.defaultPrevented) return;
        // La pantalla "Revisa tu correo" lo usa para reenviar el enlace, sin
        // poner el correo en la URL.
        try {
          sessionStorage.setItem(PENDING_EMAIL_KEY, String(new FormData(event.currentTarget).get("email") ?? ""));
        } catch {
          // Navegación privada sin almacenamiento: no pasa nada.
        }
      }}
      onChange={onChange}
      noValidate
      className="flex flex-col gap-5"
    >
      {state.message ? <InlineAlert tone="error" title={state.message} /> : null}

      <TextField
        tone="auth"
        name="full_name"
        label="Nombre completo"
        autoComplete="name"
        autoCapitalize="words"
        maxLength={80}
        defaultValue={values.full_name}
        error={errorFor("full_name")}
        required
      />
      <TextField
        tone="auth"
        name="email"
        type="email"
        label="Correo electrónico"
        hint={`Tu correo institucional, termina en @${MAIN_EMAIL_DOMAIN}`}
        autoComplete="email"
        inputMode="email"
        autoCapitalize="none"
        spellCheck={false}
        defaultValue={values.email}
        error={errorFor("email")}
        required
      />
      <SelectField
        tone="auth"
        name="career_id"
        label="Carrera"
        placeholder="Selecciona tu carrera"
        defaultValue={values.career_id ?? ""}
        error={errorFor("career_id")}
        required
      >
        {CAREERS.map((career) => (
          <option key={career.id} value={career.id}>
            {career.name}
          </option>
        ))}
      </SelectField>
      <SelectField
        tone="auth"
        name="semester"
        label="Semestre actual"
        placeholder="Selecciona tu semestre"
        defaultValue={values.semester ?? ""}
        error={errorFor("semester")}
        required
      >
        {SEMESTERS.map((semester) => (
          <option key={semester} value={semester}>{`${semester}° semestre`}</option>
        ))}
      </SelectField>
      <SelectField
        tone="auth"
        name="role"
        label="Seleccione su rol"
        placeholder="¿Cómo vas a usar UniTutor?"
        hint="Podrás cambiarlo después en tu perfil."
        defaultValue={values.role ?? ""}
        error={errorFor("role")}
        required
      >
        {ROLES.map((role) => (
          <option key={role.value} value={role.value}>
            {role.label}
          </option>
        ))}
      </SelectField>
      <PasswordField
        tone="auth"
        name="password"
        label="Crea una contraseña"
        hint="Mínimo 8 caracteres, con letras y números."
        autoComplete="new-password"
        error={errorFor("password")}
        required
      />
      <PasswordField
        tone="auth"
        name="password_confirm"
        label="Confirmar contraseña"
        autoComplete="new-password"
        error={errorFor("password_confirm")}
        required
      />

      <Button type="submit" loading={pending} className="mx-auto mt-6 h-13 w-full max-w-56 rounded-field text-sm lg:max-w-none">
        {pending ? "Creando cuenta…" : "Crear cuenta"}
      </Button>
    </form>
  );
}
