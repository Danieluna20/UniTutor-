"use client";

import { useActionState } from "react";
import { InlineAlert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { TextField } from "@/components/ui/field";
import { requestPasswordReset } from "@/lib/auth/actions";
import { useFieldErrors } from "@/lib/forms/use-field-errors";
import { emailOnlySchema, initialFormState } from "@/lib/auth/validation";

export function ResetRequestForm() {
  const [state, formAction, pending] = useActionState(requestPasswordReset, initialFormState);
  const { errorFor, onSubmit, onChange } = useFieldErrors(emailOnlySchema, state);

  if (state.status === "success") {
    return <InlineAlert tone="success" title="Revisa tu correo">{state.message}</InlineAlert>;
  }

  return (
    <form action={formAction} onSubmit={onSubmit} onChange={onChange} noValidate className="flex flex-col gap-5">
      {state.message ? <InlineAlert tone="error" title={state.message} /> : null}
      <TextField
        tone="auth"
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
      <Button type="submit" block loading={pending} className="h-13">
        {pending ? "Enviando…" : "Enviar enlace"}
      </Button>
    </form>
  );
}
