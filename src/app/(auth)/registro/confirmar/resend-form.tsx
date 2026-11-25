"use client";

import { Send } from "lucide-react";
import { useActionState, useSyncExternalStore } from "react";
import { InlineAlert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { TextField } from "@/components/ui/field";
import { resendConfirmation } from "@/lib/auth/actions";
import { useFieldErrors } from "@/lib/forms/use-field-errors";
import { emailOnlySchema, initialFormState } from "@/lib/auth/validation";
import { PENDING_EMAIL_KEY } from "../register-form";

function readPendingEmail() {
  try {
    return sessionStorage.getItem(PENDING_EMAIL_KEY) ?? "";
  } catch {
    return "";
  }
}

/** Reenvía el correo de confirmación. Usa el correo recién registrado si lo hay. */
export function ResendForm() {
  const [state, formAction, pending] = useActionState(resendConfirmation, initialFormState);
  const { errorFor, onSubmit, onChange } = useFieldErrors(emailOnlySchema, state);
  const pendingEmail = useSyncExternalStore(
    () => () => {},
    readPendingEmail,
    () => "",
  );

  return (
    <form action={formAction} onSubmit={onSubmit} onChange={onChange} noValidate className="flex flex-col gap-4">
      {state.status === "success" ? <InlineAlert tone="success" title={state.message} /> : null}
      {state.status === "error" && state.message ? <InlineAlert tone="error" title={state.message} /> : null}
      <TextField
        key={pendingEmail}
        name="email"
        type="email"
        label="Correo institucional"
        autoComplete="email"
        inputMode="email"
        autoCapitalize="none"
        defaultValue={state.values?.email ?? pendingEmail}
        error={errorFor("email")}
      />
      <Button type="submit" variant="secondary" block loading={pending}>
        {!pending ? <Send aria-hidden /> : null}
        Reenviar correo
      </Button>
    </form>
  );
}
