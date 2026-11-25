"use client";

import { useId, useRef, useState, useTransition, type ReactNode } from "react";
import type { FormState } from "@/lib/forms/form-state";
import { InlineAlert } from "./alert";
import { Button, type ButtonVariant } from "./button";

type ConfirmDialogProps = {
  /** Contenido del botón que abre el diálogo. */
  triggerLabel: ReactNode;
  triggerVariant?: ButtonVariant;
  triggerClassName?: string;
  icon?: ReactNode;
  title: string;
  description?: ReactNode;
  confirmLabel: string;
  confirmVariant?: ButtonVariant;
  cancelLabel?: string;
  /** Acción del servidor. Si devuelve error, se muestra en el diálogo. */
  action: () => Promise<FormState | void>;
};

/**
 * Diálogo de confirmación accesible (elemento <dialog> nativo: atrapa el foco
 * y se cierra con Escape). Como el "¿Aceptas dar esta tutoría…?" del prototipo.
 */
export function ConfirmDialog({
  triggerLabel,
  triggerVariant = "secondary",
  triggerClassName,
  icon,
  title,
  description,
  confirmLabel,
  confirmVariant = "primary",
  cancelLabel = "Cancelar",
  action,
}: ConfirmDialogProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const ids = useId();
  const [error, setError] = useState<string>();
  const [pending, startTransition] = useTransition();

  return (
    <>
      <Button variant={triggerVariant} className={triggerClassName} onClick={() => ref.current?.showModal()}>
        {triggerLabel}
      </Button>
      <dialog
        ref={ref}
        aria-labelledby={`${ids}-titulo`}
        aria-describedby={description ? `${ids}-texto` : undefined}
        onClose={() => setError(undefined)}
        className="m-auto w-[calc(100%-2.5rem)] max-w-sm rounded-card bg-surface p-5 text-center shadow-xl backdrop:bg-ink/50 backdrop:backdrop-blur-[1px]"
      >
        {icon ? <div className="mx-auto mb-3 grid size-12 place-items-center rounded-full bg-success-tint text-success [&_svg]:size-6">{icon}</div> : null}
        <h2 id={`${ids}-titulo`} className="text-base font-bold text-ink">
          {title}
        </h2>
        {description ? (
          <p id={`${ids}-texto`} className="mt-1.5 text-xs leading-relaxed text-muted">
            {description}
          </p>
        ) : null}
        {error ? <InlineAlert tone="error" title={error} className="mt-3 text-left" /> : null}
        <div className="mt-5 grid grid-cols-2 gap-3">
          <Button variant="secondary" onClick={() => ref.current?.close()} disabled={pending}>
            {cancelLabel}
          </Button>
          <Button
            variant={confirmVariant}
            loading={pending}
            onClick={() =>
              startTransition(async () => {
                const result = await action();
                if (result?.status === "error") setError(result.message);
              })
            }
          >
            {confirmLabel}
          </Button>
        </div>
      </dialog>
    </>
  );
}
