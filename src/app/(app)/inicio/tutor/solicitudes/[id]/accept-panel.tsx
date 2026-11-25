"use client";

import { CalendarCheck, Undo2 } from "lucide-react";
import { useId, useState } from "react";
import { Card, Overline } from "@/components/ui/card";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { sessionCost } from "@/lib/cost";
import { durationLong, formatCOP } from "@/lib/format";
import { makeOffer, withdrawOffer } from "@/lib/tutor/actions";
import { RATE_MAX, RATE_MIN, parseRate } from "@/lib/tutor/validation";

type AcceptPanelProps = {
  requestId: string;
  studentName: string;
  whenLabel: string;
  durationMinutes: number;
  people: number;
  defaultRate: number;
  myOffer: { id: string; status: string; hourly_rate: number } | null;
};

/** "Resumen de pago" + "Aceptar tutoría" (detalle de solicitud del tutor). */
export function AcceptPanel({ requestId, studentName, whenLabel, durationMinutes, people, defaultRate, myOffer }: AcceptPanelProps) {
  const ids = useId();
  const [rateText, setRateText] = useState(String(myOffer?.hourly_rate ?? defaultRate));
  const rate = parseRate(rateText);
  const valid = rate >= RATE_MIN && rate <= RATE_MAX;
  const { total, perPerson } = sessionCost(valid ? rate : 0, durationMinutes, people);
  const pending = myOffer?.status === "pendiente";

  return (
    <div id="aceptar" className="space-y-4 scroll-mt-20">
      <Card className="border-success-line">
        <div className="flex items-center justify-between">
          <Overline className="text-success-strong">Resumen de pago</Overline>
          <span className="text-2xs text-muted">Ingreso total</span>
        </div>
        <div className="mt-3 space-y-2 text-xs">
          <div className="flex items-center justify-between gap-3">
            <label htmlFor={`${ids}-tarifa`} className="text-ink-soft">
              Tu tarifa por hora
            </label>
            <div className="relative w-32">
              <span className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-sm text-muted">$</span>
              <input
                id={`${ids}-tarifa`}
                inputMode="numeric"
                value={rateText}
                onChange={(event) => setRateText(event.target.value)}
                disabled={pending}
                aria-invalid={!valid || undefined}
                aria-describedby={`${ids}-ayuda`}
                className="h-10 w-full rounded-field border border-line bg-surface pr-3 pl-6 text-right text-sm font-bold text-ink outline-none focus:border-brand focus:ring-3 focus:ring-brand/15 disabled:bg-canvas aria-invalid:border-danger"
              />
            </div>
          </div>
          <p id={`${ids}-ayuda`} className={valid ? "text-2xs text-muted" : "text-2xs font-semibold text-danger"}>
            {valid ? "Sugerido: $15.000 – $25.000 por hora." : "Usa una tarifa entre $5.000 y $200.000 por hora."}
          </p>
          <div className="flex justify-between">
            <span className="text-ink-soft">Duración</span>
            <span className="font-semibold text-ink">{durationLong(durationMinutes)}</span>
          </div>
          {people > 1 ? (
            <div className="flex justify-between">
              <span className="text-ink-soft">Cada estudiante paga</span>
              <span className="font-semibold text-ink">{formatCOP(perPerson)} ({people} pers.)</span>
            </div>
          ) : null}
          <div className="flex items-center justify-between border-t border-line pt-3">
            <span className="text-sm font-bold text-ink">Total a recibir</span>
            <span className="text-2xl font-bold text-success">{formatCOP(total)}</span>
          </div>
        </div>
      </Card>

      {pending ? (
        <div className="space-y-2 text-center">
          <p className="rounded-card bg-brand-soft p-3 text-xs text-ink-soft">
            Enviaste tu oferta de <strong>{formatCOP(myOffer.hourly_rate)}/h</strong>. {studentName} la verá y elegirá tutor; te avisaremos.
          </p>
          <ConfirmDialog
            triggerLabel={
              <>
                <Undo2 aria-hidden /> Retirar oferta
              </>
            }
            triggerVariant="ghost"
            title="¿Retirar tu oferta?"
            description="El estudiante ya no podrá elegirte para esta tutoría. Podrás volver a ofertar mientras siga abierta."
            confirmLabel="Retirar"
            action={() => withdrawOffer(requestId, myOffer.id)}
          />
        </div>
      ) : (
        <ConfirmDialog
          triggerLabel="Aceptar tutoría"
          triggerVariant="success"
          triggerClassName="h-13 w-full text-base"
          icon={<CalendarCheck />}
          title={`¿Aceptas dar esta tutoría ${whenLabel}?`}
          description={`Tarifa ${valid ? formatCOP(rate) : "—"}/h · total ${formatCOP(total)}. Se notificará de inmediato a ${studentName}, que elegirá tutor.`}
          confirmLabel="Confirmar"
          confirmVariant="success"
          action={async () => (valid ? makeOffer(requestId, rate) : { status: "error", message: "Revisa tu tarifa." })}
        />
      )}
    </div>
  );
}
