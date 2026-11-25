"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useActionState } from "react";
import { InlineAlert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { TextField } from "@/components/ui/field";
import { PasswordField } from "@/components/ui/password-field";
import { signIn } from "@/lib/auth/actions";
import { useFieldErrors } from "@/lib/forms/use-field-errors";
import { initialFormState, loginSchema } from "@/lib/auth/validation";

export function LoginForm() {
  const searchParams = useSearchParams();
  const [state, formAction, pending] = useActionState(signIn, initialFormState);
  const { errorFor, onSubmit, onChange } = useFieldErrors(loginSchema, state);
  const linkError = searchParams.get("error") === "enlace" && state.status === "idle";

  return (
    <form action={formAction} onSubmit={onSubmit} onChange={onChange} noValidate className="flex flex-col gap-5">
      <input type="hidden" name="next" value={searchParams.get("next") ?? ""} />

      {linkError ? (
        <InlineAlert tone="warning" title="El enlace no funcionó">
          Puede que haya vencido o que ya se haya usado. Inicia sesión o pide uno nuevo.
        </InlineAlert>
      ) : null}
      {state.message ? (
        <InlineAlert tone="error" title={state.message}>
          {state.code === "email_not_confirmed" ? (
            <Link href="/registro/confirmar" className="font-semibold underline underline-offset-2">
              Reenviar el correo de confirmación
            </Link>
          ) : null}
        </InlineAlert>
      ) : null}

      <TextField
        tone="brand"
        name="email"
        type="email"
        label="Correo electrónico"
        autoComplete="email"
        inputMode="email"
        autoCapitalize="none"
        spellCheck={false}
        defaultValue={state.values?.email}
        error={errorFor("email")}
        required
      />
      <PasswordField
        tone="brand"
        name="password"
        label="Contraseña"
        autoComplete="current-password"
        error={errorFor("password")}
        required
      />

      <Button
        type="submit"
        variant="light"
        loading={pending}
        className="relative z-10 mx-auto mt-6 h-13 w-full max-w-56 rounded-field text-sm font-semibold shadow-card lg:max-w-none"
      >
        {pending ? "Entrando…" : "Iniciar sesión"}
      </Button>
    </form>
  );
}
