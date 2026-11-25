"use client";

import Link from "next/link";
import { useActionState } from "react";
import { InlineAlert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { PasswordField } from "@/components/ui/password-field";
import { updatePassword } from "@/lib/auth/actions";
import { useFieldErrors } from "@/lib/forms/use-field-errors";
import { initialFormState, newPasswordSchema } from "@/lib/auth/validation";

export function NewPasswordForm() {
  const [state, formAction, pending] = useActionState(updatePassword, initialFormState);
  const { errorFor, onSubmit, onChange } = useFieldErrors(newPasswordSchema, state);

  return (
    <form action={formAction} onSubmit={onSubmit} onChange={onChange} noValidate className="flex flex-col gap-5">
      {state.message ? (
        <InlineAlert tone="error" title={state.message}>
          {state.message.includes("venció") ? (
            <Link href="/recuperar" className="font-semibold underline underline-offset-2">
              Pedir un enlace nuevo
            </Link>
          ) : null}
        </InlineAlert>
      ) : null}
      <PasswordField
        tone="auth"
        name="password"
        label="Nueva contraseña"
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
      <Button type="submit" block loading={pending} className="h-13">
        {pending ? "Guardando…" : "Guardar contraseña"}
      </Button>
    </form>
  );
}
