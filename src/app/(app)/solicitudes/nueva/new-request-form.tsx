"use client";

import { useActionState } from "react";
import { InlineAlert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { SelectField, TextField, controlClasses } from "@/components/ui/field";
import { TextareaField } from "@/components/ui/textarea-field";
import { CAREERS } from "@/lib/careers";
import { cn } from "@/lib/cn";
import { initialFormState } from "@/lib/forms/form-state";
import { useFieldErrors } from "@/lib/forms/use-field-errors";
import { createRequest } from "@/lib/requests/actions";
import { DURATIONS, requestInput, requestSchema } from "@/lib/requests/validation";
import { InviteFriends } from "./invite-friends";

type NewRequestFormProps = {
  careerId: number;
  ownEmail: string;
  defaultSubject: string;
  subjectSuggestions: string[];
  minDate: string;
  maxDate: string;
};

export function NewRequestForm({ careerId, ownEmail, defaultSubject, subjectSuggestions, minDate, maxDate }: NewRequestFormProps) {
  const [state, formAction, pending] = useActionState(createRequest, initialFormState);
  const { errorFor, onSubmit, onChange, clearError } = useFieldErrors(requestSchema, state, requestInput);
  const values = state.values ?? {};
  const invites = values.invites ? values.invites.split(",").filter(Boolean) : [];
  const duration = values.duration_minutes || "60";

  return (
    <form action={formAction} onSubmit={onSubmit} onChange={onChange} noValidate className="flex flex-col gap-5">
      {state.message ? <InlineAlert tone="error" title={state.message} /> : null}

      <SelectField name="career_id" label="Carrera" defaultValue={values.career_id || String(careerId)} error={errorFor("career_id")} hint="Avisaremos a los tutores de esta carrera.">
        {CAREERS.map((career) => (
          <option key={career.id} value={career.id}>
            {career.name}
          </option>
        ))}
      </SelectField>

      <TextField
        name="subject_text"
        label="Asignatura"
        placeholder="Ej.: Bases de Datos I"
        maxLength={80}
        list="sugerencias-asignatura"
        autoComplete="off"
        defaultValue={values.subject_text ?? defaultSubject}
        error={errorFor("subject_text")}
        required
      />
      <datalist id="sugerencias-asignatura">
        {subjectSuggestions.map((subject) => (
          <option key={subject} value={subject} />
        ))}
      </datalist>

      <TextField
        name="topic"
        label="Tema específico"
        placeholder="Ej.: Modelo relacional"
        maxLength={120}
        defaultValue={values.topic}
        error={errorFor("topic")}
        required
      />

      <TextareaField
        name="description"
        label="Descripción corta"
        placeholder="Cuéntale al tutor qué no entiendes (opcional)."
        maxLength={200}
        defaultValue={values.description}
        error={errorFor("description")}
      />

      <fieldset className="flex flex-col gap-1.5">
        <legend className="mb-1.5 text-2xs font-bold tracking-wide text-muted uppercase">Fecha y hora preferidas</legend>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label htmlFor="date" className="sr-only">
              Fecha
            </label>
            <input
              id="date"
              name="date"
              type="date"
              min={minDate}
              max={maxDate}
              defaultValue={values.date}
              aria-invalid={errorFor("date") ? true : undefined}
              aria-describedby={errorFor("date") ? "date-error" : undefined}
              className={controlClasses("app", Boolean(errorFor("date")))}
            />
          </div>
          <div>
            <label htmlFor="time" className="sr-only">
              Hora
            </label>
            <input
              id="time"
              name="time"
              type="time"
              step={900}
              defaultValue={values.time}
              aria-invalid={errorFor("time") ? true : undefined}
              aria-describedby={errorFor("time") ? "time-error" : undefined}
              className={controlClasses("app", Boolean(errorFor("time")))}
            />
          </div>
        </div>
        {errorFor("date") ? (
          <p id="date-error" className="text-2xs font-semibold text-danger">
            {errorFor("date")}
          </p>
        ) : null}
        {errorFor("time") ? (
          <p id="time-error" className="text-2xs font-semibold text-danger">
            {errorFor("time")}
          </p>
        ) : null}
      </fieldset>

      <fieldset>
        <legend className="mb-1.5 text-2xs font-bold tracking-wide text-muted uppercase">Duración estimada</legend>
        <div className="grid grid-cols-3 gap-2">
          {DURATIONS.map((option) => (
            <label key={option.value} className="relative">
              <input
                type="radio"
                name="duration_minutes"
                value={option.value}
                defaultChecked={String(option.value) === duration}
                className="peer sr-only"
              />
              <span
                className={cn(
                  "flex h-11 cursor-pointer items-center justify-center rounded-field border border-line bg-surface text-sm font-semibold text-ink-soft transition-colors",
                  "peer-checked:border-brand peer-checked:bg-brand peer-checked:text-white",
                  "peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-brand",
                )}
              >
                {option.label}
              </span>
            </label>
          ))}
        </div>
        {errorFor("duration_minutes") ? <p className="mt-1.5 text-2xs font-semibold text-danger">{errorFor("duration_minutes")}</p> : null}
      </fieldset>

      <InviteFriends
        key={state === initialFormState ? "inicio" : values.invites}
        initial={invites}
        ownEmail={ownEmail}
        error={errorFor("invites")}
        onEdit={() => clearError("invites")}
      />

      <InlineAlert>
        La tarifa la fija cada tutor. <strong>Verás el valor antes de confirmar.</strong>
      </InlineAlert>

      <Button type="submit" size="lg" block loading={pending} className="shadow-cta">
        {pending ? "Publicando…" : "Publicar solicitud"}
      </Button>
    </form>
  );
}
