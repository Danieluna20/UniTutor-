"use client";

import { Ban, Check, X } from "lucide-react";
import { useState, useTransition } from "react";
import { InlineAlert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { acceptOffer, cancelRequest, respondInvitation } from "@/lib/requests/actions";

export function ChooseTutorButton({ offerId, tutorName, summary }: { offerId: string; tutorName: string; summary: string }) {
  return (
    <ConfirmDialog
      triggerLabel={`Elegir a ${tutorName}`}
      triggerVariant="primary"
      triggerClassName="w-full"
      icon={<Check />}
      title={`¿Confirmas a ${tutorName} como tutor?`}
      description={`${summary} Las demás ofertas se cerrarán y podrán coordinar el lugar por WhatsApp.`}
      confirmLabel="Confirmar"
      action={() => acceptOffer(offerId)}
    />
  );
}

export function CancelRequestButton({ requestId }: { requestId: string }) {
  return (
    <ConfirmDialog
      triggerLabel="Cancelar solicitud"
      triggerVariant="danger"
      triggerClassName="mx-auto"
      icon={<Ban />}
      title="¿Cancelar esta solicitud?"
      description="Los tutores ya no podrán aceptarla y avisaremos a tus invitados. No se puede deshacer."
      confirmLabel="Sí, cancelar"
      confirmVariant="primary"
      cancelLabel="Volver"
      action={() => cancelRequest(requestId)}
    />
  );
}

export function InvitationResponse({ requestId, participantId }: { requestId: string; participantId: string }) {
  const [error, setError] = useState<string>();
  const [pending, startTransition] = useTransition();
  const [choice, setChoice] = useState<boolean>();

  function respond(accept: boolean) {
    setChoice(accept);
    startTransition(async () => {
      const result = await respondInvitation(requestId, participantId, accept);
      if (result?.status === "error") setError(result.message);
    });
  }

  return (
    <div className="space-y-3">
      {error ? <InlineAlert tone="error" title={error} /> : null}
      <div className="grid grid-cols-2 gap-3">
        <Button variant="secondary" onClick={() => respond(false)} loading={pending && choice === false} disabled={pending}>
          {!(pending && choice === false) ? <X aria-hidden /> : null}
          No puedo
        </Button>
        <Button onClick={() => respond(true)} loading={pending && choice === true} disabled={pending}>
          {!(pending && choice === true) ? <Check aria-hidden /> : null}
          Me uno
        </Button>
      </div>
    </div>
  );
}
