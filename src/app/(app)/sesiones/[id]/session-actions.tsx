"use client";

import { Ban, BellPlus, CalendarCheck2, Check, Send, UserPlus } from "lucide-react";
import { useActionState, useState, useTransition } from "react";
import { InlineAlert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { ToggleChip } from "@/components/ui/chip";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { TextField } from "@/components/ui/field";
import { MAIN_EMAIL_DOMAIN } from "@/lib/auth/validation";
import { initialFormState } from "@/lib/forms/form-state";
import { inviteFriend } from "@/lib/requests/actions";
import { cancelSession, completeSession, setLocation } from "@/lib/sessions/actions";

export const CAMPUS_PLACES = ["Biblioteca", "Facultad de Ingenierías", "Cafetería", "Zonas verdes"];

/** Lugar de encuentro: lugares frecuentes de la universidad o uno propio. */
export function LocationPicker({ sessionId, current, canEdit }: { sessionId: string; current: string | null; canEdit: boolean }) {
  const isCustom = current !== null && !CAMPUS_PLACES.includes(current);
  const [choice, setChoice] = useState<string | null>(isCustom ? "otro" : current);
  const [custom, setCustom] = useState(isCustom ? (current ?? "") : "");
  const [error, setError] = useState<string>();
  const [pending, startTransition] = useTransition();
  const value = choice === "otro" ? custom : choice;
  const dirty = value !== current;

  if (!canEdit) {
    return <p className="text-sm font-semibold text-ink">{current ?? <span className="font-normal text-muted italic">Por acordar con el tutor</span>}</p>;
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2" role="group" aria-label="Lugares frecuentes">
        {CAMPUS_PLACES.map((place) => (
          <ToggleChip key={place} selected={choice === place} onClick={() => setChoice(place)}>
            {place}
          </ToggleChip>
        ))}
        <ToggleChip selected={choice === "otro"} onClick={() => setChoice("otro")}>
          Otro lugar
        </ToggleChip>
      </div>
      {choice === "otro" ? (
        <TextField
          name="lugar"
          label="¿Dónde se encuentran?"
          placeholder="Ej.: Bloque 21, salón 104"
          maxLength={120}
          value={custom}
          onChange={(event) => setCustom(event.target.value)}
        />
      ) : null}
      {error ? <InlineAlert tone="error" title={error} /> : null}
      {dirty && value ? (
        <Button
          size="sm"
          variant="dark"
          loading={pending}
          onClick={() =>
            startTransition(async () => {
              const result = await setLocation(sessionId, value);
              if (result?.status === "error") setError(result.message);
            })
          }
        >
          <Check aria-hidden className="size-4!" />
          Guardar lugar
        </Button>
      ) : null}
    </div>
  );
}

/** Descarga un archivo .ics para agregar la tutoría al calendario del celular. */
export function ReminderButton({ id, title, description, location, start, minutes }: {
  id: string;
  title: string;
  description: string;
  location: string | null;
  start: string;
  minutes: number;
}) {
  function download() {
    const stamp = (date: Date) => date.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
    const begin = new Date(start);
    const end = new Date(begin.getTime() + minutes * 60_000);
    const text = (value: string) => value.replace(/([,;\\])/g, "\\$1").replace(/\n/g, "\\n");
    const ics = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//UniTutor//ES",
      "BEGIN:VEVENT",
      `UID:${id}@unitutor`,
      `DTSTAMP:${stamp(new Date())}`,
      `DTSTART:${stamp(begin)}`,
      `DTEND:${stamp(end)}`,
      `SUMMARY:${text(title)}`,
      `DESCRIPTION:${text(description)}`,
      `LOCATION:${text(location ?? "Universidad de Córdoba")}`,
      "BEGIN:VALARM",
      "TRIGGER:-PT30M",
      "ACTION:DISPLAY",
      `DESCRIPTION:${text(title)}`,
      "END:VALARM",
      "END:VEVENT",
      "END:VCALENDAR",
    ].join("\r\n");
    const url = URL.createObjectURL(new Blob([ics], { type: "text/calendar;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = "tutoria-unitutor.ics";
    link.click();
    URL.revokeObjectURL(url);
  }

  return (
    <Button variant="secondary" size="sm" onClick={download}>
      <BellPlus aria-hidden className="size-4!" />
      Agregar recordatorio
    </Button>
  );
}

export function InviteMore({ requestId }: { requestId: string }) {
  const [open, setOpen] = useState(false);
  const [state, formAction, pending] = useActionState(inviteFriend.bind(null, requestId), initialFormState);

  if (!open) {
    return (
      <Button variant="secondary" size="sm" onClick={() => setOpen(true)}>
        <UserPlus aria-hidden className="size-4!" />
        Invitar más amigos
      </Button>
    );
  }
  return (
    <form action={formAction} className="col-span-2 space-y-2 rounded-card border border-line bg-surface p-3">
      <TextField
        key={state.status === "success" ? state.message : "form"}
        name="email"
        type="email"
        label="Correo institucional de tu amigo"
        placeholder={`correo@${MAIN_EMAIL_DOMAIN}`}
        autoCapitalize="none"
        defaultValue={state.status === "error" ? state.values?.email : ""}
        error={state.fieldErrors?.email}
      />
      {state.status === "success" ? <p className="text-2xs font-semibold text-success-strong">{state.message}</p> : null}
      <Button type="submit" size="sm" variant="dark" loading={pending}>
        <Send aria-hidden className="size-4!" />
        Invitar
      </Button>
    </form>
  );
}

export function CompleteSessionButton({ sessionId, canComplete }: { sessionId: string; canComplete: boolean }) {
  return canComplete ? (
    <ConfirmDialog
      triggerLabel="Finalizar sesión"
      triggerVariant="primary"
      triggerClassName="h-13 w-full text-base"
      icon={<CalendarCheck2 />}
      title="¿La tutoría ya terminó?"
      description="Quedará en el historial de todos y contará como tutoría completada del tutor."
      confirmLabel="Sí, finalizar"
      action={() => completeSession(sessionId)}
    />
  ) : (
    <Button block disabled className="h-13 text-base">
      Finalizar sesión
    </Button>
  );
}

export function CancelSessionButton({ sessionId }: { sessionId: string }) {
  return (
    <ConfirmDialog
      triggerLabel="Cancelar sesión"
      triggerVariant="danger"
      triggerClassName="mx-auto"
      icon={<Ban />}
      title="¿Cancelar la sesión?"
      description="Avisaremos al tutor y a los participantes. No se puede deshacer."
      confirmLabel="Sí, cancelar"
      cancelLabel="Volver"
      action={() => cancelSession(sessionId)}
    />
  );
}
