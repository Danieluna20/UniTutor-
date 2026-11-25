"use client";

import { Send } from "lucide-react";
import { useId, useState, type KeyboardEvent } from "react";
import { Button } from "@/components/ui/button";
import { RemovableChip } from "@/components/ui/chip";
import { Switch } from "@/components/ui/switch";
import { MAIN_EMAIL_DOMAIN } from "@/lib/auth/validation";
import { cn } from "@/lib/cn";
import { MAX_INVITES, inviteEmail } from "@/lib/requests/validation";

type InviteFriendsProps = {
  initial: string[];
  ownEmail: string;
  error?: string;
  onEdit: () => void;
};

/**
 * "¿Quieres dividir el costo con amigos?": agrega correos institucionales.
 * Cada correo viaja al servidor como un campo oculto `invites`.
 */
export function InviteFriends({ initial, ownEmail, error, onEdit }: InviteFriendsProps) {
  const ids = useId();
  const [enabled, setEnabled] = useState(initial.length > 0);
  const [emails, setEmails] = useState(initial);
  const [draft, setDraft] = useState("");
  const [draftError, setDraftError] = useState<string>();
  const shownError = draftError ?? error;

  function add() {
    const parsed = inviteEmail.safeParse(draft);
    if (!parsed.success) return setDraftError(parsed.error.issues[0]?.message);
    const email = parsed.data;
    if (email === ownEmail) return setDraftError("No puedes invitarte a ti mismo.");
    if (emails.includes(email)) return setDraftError("Ese correo ya está en la lista.");
    if (emails.length >= MAX_INVITES) return setDraftError(`Puedes invitar hasta ${MAX_INVITES} amigos.`);
    setEmails([...emails, email]);
    setDraft("");
    setDraftError(undefined);
    onEdit();
  }

  function onKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "Enter") {
      event.preventDefault();
      add();
    }
  }

  return (
    <div className="rounded-card border border-line bg-surface p-4 shadow-card">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p id={`${ids}-titulo`} className="text-sm font-semibold text-ink">
            ¿Quieres dividir el costo con amigos?
          </p>
          <p className="text-2xs text-muted">Estudien juntos y paguen menos por persona</p>
        </div>
        <Switch
          checked={enabled}
          onChange={(value) => {
            setEnabled(value);
            onEdit();
          }}
          labelledBy={`${ids}-titulo`}
        />
      </div>

      {enabled ? (
        <div className="mt-4 border-t border-line pt-4">
          <label htmlFor={`${ids}-correo`} className="sr-only">
            Correo institucional de tu amigo
          </label>
          <div className="flex gap-2">
            <input
              id={`${ids}-correo`}
              data-field="invites"
              type="email"
              inputMode="email"
              autoCapitalize="none"
              spellCheck={false}
              value={draft}
              onChange={(event) => {
                setDraft(event.target.value);
                setDraftError(undefined);
              }}
              onKeyDown={onKeyDown}
              placeholder={`correo@${MAIN_EMAIL_DOMAIN}`}
              aria-invalid={shownError ? true : undefined}
              aria-describedby={shownError ? `${ids}-error` : `${ids}-ayuda`}
              className={cn(
                "h-10 min-w-0 flex-1 rounded-field border border-line bg-canvas px-3 text-xs text-ink outline-none placeholder:text-subtle focus:border-brand focus:ring-3 focus:ring-brand/15",
                shownError && "border-danger",
              )}
            />
            <Button size="sm" variant="dark" className="h-10" onClick={add}>
              <Send aria-hidden className="size-4!" />
              Invitar
            </Button>
          </div>
          {shownError ? (
            <p id={`${ids}-error`} className="mt-1.5 text-2xs font-semibold text-danger">
              {shownError}
            </p>
          ) : (
            <p id={`${ids}-ayuda`} className="mt-1.5 text-2xs text-muted">
              Les avisaremos para que se unan. El costo se divide entre todos.
            </p>
          )}

          {emails.length > 0 ? (
            <ul className="mt-3 flex flex-wrap gap-2" aria-label="Amigos invitados">
              {emails.map((email) => (
                <li key={email} className="max-w-full">
                  <RemovableChip
                    className="max-w-full"
                    onRemove={() => {
                      setEmails(emails.filter((item) => item !== email));
                      onEdit();
                    }}
                  >
                    {email}
                  </RemovableChip>
                  <input type="hidden" name="invites" value={email} />
                </li>
              ))}
            </ul>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
