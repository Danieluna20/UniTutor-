"use client";

import { Plus, X } from "lucide-react";
import { useActionState, useTransition } from "react";
import { InlineAlert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { SelectField, TextField, controlClasses } from "@/components/ui/field";
import { ROLES, SEMESTERS } from "@/lib/auth/validation";
import { CAREERS } from "@/lib/careers";
import { cn } from "@/lib/cn";
import { initialFormState } from "@/lib/forms/form-state";
import { addSubject, removeSubject, updatePhone, updateProfile, updateRate } from "@/lib/profile/actions";

function Saved({ message }: { message?: string }) {
  return message ? (
    <p role="status" className="text-2xs font-semibold text-success-strong">
      {message}
    </p>
  ) : null;
}

export function PhoneForm({ phone }: { phone: string }) {
  const [state, action, pending] = useActionState(updatePhone, initialFormState);
  const error = state.fieldErrors?.phone;
  return (
    <form action={action} className="space-y-1.5">
      <div className="flex items-center justify-between">
        <label htmlFor="phone" className="flex items-center gap-1.5 text-xs font-semibold text-ink">
          <span aria-hidden className="size-1.5 rounded-full bg-whatsapp" /> Número de WhatsApp
        </label>
        <span className="rounded-full bg-canvas px-2 py-0.5 text-2xs text-muted">Opcional</span>
      </div>
      <div className="flex gap-2">
        <input
          id="phone"
          name="phone"
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          placeholder="310 482 9104"
          defaultValue={state.values?.phone ?? phone}
          aria-invalid={error ? true : undefined}
          aria-describedby="phone-ayuda"
          className={cn(controlClasses("app", Boolean(error)), "flex-1")}
        />
        <Button type="submit" variant="dark" loading={pending} className="h-11">
          Guardar
        </Button>
      </div>
      <p id="phone-ayuda" className={error ? "text-2xs font-semibold text-danger" : "text-2xs text-muted"}>
        {error ?? "Solo se usa para habilitar el botón de WhatsApp con tus compañeros de sesión."}
      </p>
      {state.status === "success" ? <Saved message={state.message} /> : null}
    </form>
  );
}

export function ProfileForm({ profile }: { profile: { full_name: string; career_id: number; semester: number; role: string } }) {
  const [state, action, pending] = useActionState(updateProfile, initialFormState);
  const values = state.values ?? {
    full_name: profile.full_name,
    career_id: String(profile.career_id),
    semester: String(profile.semester),
    role: profile.role,
  };
  return (
    <form action={action} className="space-y-4">
      {state.status === "error" && state.message ? <InlineAlert tone="error" title={state.message} /> : null}
      <TextField name="full_name" label="Nombre completo" autoComplete="name" defaultValue={values.full_name} error={state.fieldErrors?.full_name} />
      <SelectField name="career_id" label="Carrera" defaultValue={values.career_id} error={state.fieldErrors?.career_id}>
        {CAREERS.map((career) => (
          <option key={career.id} value={career.id}>
            {career.name}
          </option>
        ))}
      </SelectField>
      <div className="grid grid-cols-2 gap-3">
        <SelectField name="semester" label="Semestre" defaultValue={values.semester} error={state.fieldErrors?.semester}>
          {SEMESTERS.map((semester) => (
            <option key={semester} value={semester}>{`${semester}°`}</option>
          ))}
        </SelectField>
        <SelectField name="role" label="Rol" defaultValue={values.role} error={state.fieldErrors?.role}>
          {ROLES.map((role) => (
            <option key={role.value} value={role.value}>
              {role.value === "ambos" ? "Ambos" : role.value === "tutor" ? "Tutor" : "Estudiante"}
            </option>
          ))}
        </SelectField>
      </div>
      <div className="flex items-center gap-3">
        <Button type="submit" loading={pending}>
          Guardar datos
        </Button>
        {state.status === "success" ? <Saved message={state.message} /> : null}
      </div>
    </form>
  );
}

export function RateForm({ rate }: { rate: number | null }) {
  const [state, action, pending] = useActionState(updateRate, initialFormState);
  const error = state.fieldErrors?.hourly_rate;
  return (
    <form action={action} className="space-y-1.5">
      <div className="flex items-center justify-between gap-3">
        <div>
          <label htmlFor="hourly_rate" className="text-xs font-semibold text-ink">
            Tarifa por hora
          </label>
          <p className="text-2xs text-muted">Sugerido: $15.000 – $25.000</p>
        </div>
        <div className="flex items-center gap-2">
          <div className="relative w-32">
            <span className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-sm text-muted">$</span>
            <input
              id="hourly_rate"
              name="hourly_rate"
              inputMode="numeric"
              placeholder="20.000"
              defaultValue={state.values?.hourly_rate ?? (rate ? new Intl.NumberFormat("es-CO").format(rate) : "")}
              aria-invalid={error ? true : undefined}
              className={cn(controlClasses("app", Boolean(error)), "pl-6 text-right font-bold")}
            />
          </div>
          <Button type="submit" variant="dark" size="sm" className="h-11" loading={pending}>
            Guardar
          </Button>
        </div>
      </div>
      {error ? <p className="text-2xs font-semibold text-danger">{error}</p> : null}
      {state.status === "success" ? <Saved message={state.message} /> : null}
    </form>
  );
}

export function SubjectsForm({ subjects }: { subjects: { id: number; name: string }[] }) {
  const [state, action, pending] = useActionState(addSubject, initialFormState);
  const [removing, startRemoving] = useTransition();
  const error = state.fieldErrors?.name;
  return (
    <div className="space-y-3">
      <p className="text-xs font-semibold text-ink">Asignaturas que dominas</p>
      {subjects.length > 0 ? (
        <ul className="flex flex-wrap gap-2">
          {subjects.map((subject) => (
            <li key={subject.id} className="inline-flex h-8 items-center gap-1 rounded-full bg-brand-soft pr-1.5 pl-3.5 text-xs font-medium text-brand">
              {subject.name}
              <button
                type="button"
                disabled={removing}
                onClick={() => startRemoving(async () => void (await removeSubject(subject.id)))}
                aria-label={`Quitar ${subject.name}`}
                className="grid size-5 place-items-center rounded-full hover:bg-brand-muted/60"
              >
                <X aria-hidden className="size-3.5" />
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-2xs text-muted">Opcional. Sirve para marcar “posible coincidencia” en tus alertas; igual recibes todas las solicitudes de tu carrera.</p>
      )}
      <form action={action} className="flex gap-2">
        <label htmlFor="nueva-asignatura" className="sr-only">
          Nueva asignatura
        </label>
        <input
          id="nueva-asignatura"
          name="name"
          placeholder="Ej.: Cálculo Diferencial"
          maxLength={80}
          defaultValue={state.values?.name}
          aria-invalid={error ? true : undefined}
          className={cn(controlClasses("app", Boolean(error)), "h-10 flex-1")}
        />
        <Button type="submit" variant="secondary" size="sm" className="h-10" loading={pending}>
          <Plus aria-hidden className="size-4!" />
          Agregar
        </Button>
      </form>
      {error ? <p className="text-2xs font-semibold text-danger">{error}</p> : null}
    </div>
  );
}
