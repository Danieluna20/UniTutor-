"use client";

import { Plus, Send } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { RemovableChip, ToggleChip } from "@/components/ui/chip";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { Switch } from "@/components/ui/switch";

// Piezas interactivas de la galería de componentes.

const MODES = [
  { value: "estudiante", label: "Modo estudiante" },
  { value: "tutor", label: "Modo tutor" },
] as const;

export function ModeDemo() {
  const [mode, setMode] = useState<(typeof MODES)[number]["value"]>("estudiante");
  return <SegmentedControl label="Modo de uso" options={MODES} value={mode} onChange={setMode} />;
}

export function LoadingButtonDemo() {
  const [loading, setLoading] = useState(false);
  return (
    <Button
      block
      loading={loading}
      onClick={() => {
        setLoading(true);
        setTimeout(() => setLoading(false), 1500);
      }}
    >
      {loading ? "Publicando…" : "Publicar solicitud"}
    </Button>
  );
}

const HIGHLIGHTS = ["Explicó claro", "Puntual", "Paciente", "Dominaba el tema"];

export function ToggleChipsDemo() {
  const [selected, setSelected] = useState<string[]>(["Explicó claro", "Puntual"]);
  return (
    <div className="flex flex-wrap gap-2">
      {HIGHLIGHTS.map((item) => (
        <ToggleChip
          key={item}
          selected={selected.includes(item)}
          onClick={() => setSelected((prev) => (prev.includes(item) ? prev.filter((x) => x !== item) : [...prev, item]))}
        >
          {item}
        </ToggleChip>
      ))}
    </div>
  );
}

export function SplitCostDemo() {
  const [split, setSplit] = useState(true);
  const [friends, setFriends] = useState(["Camila Gómez", "Andrés Felipe", "Sofía M."]);
  return (
    <div className="rounded-card border border-line bg-surface p-4 shadow-card">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p id="split-label" className="text-sm font-semibold text-ink">
            ¿Quieres dividir el costo con amigos?
          </p>
          <p className="text-2xs text-muted">Estudien juntos y paguen menos por persona</p>
        </div>
        <Switch checked={split} onChange={setSplit} labelledBy="split-label" />
      </div>
      {split ? (
        <>
          <div className="mt-3 flex gap-2">
            <label htmlFor="invite-demo" className="sr-only">
              Correo institucional del amigo
            </label>
            <input
              id="invite-demo"
              type="email"
              placeholder="Correo institucional…"
              className="h-10 min-w-0 flex-1 rounded-field border border-line bg-canvas px-3 text-xs outline-none placeholder:text-subtle focus:border-brand"
            />
            <Button size="sm" variant="dark" className="h-10">
              <Send aria-hidden />
              Invitar
            </Button>
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            {friends.map((name) => (
              <RemovableChip key={name} onRemove={() => setFriends((prev) => prev.filter((x) => x !== name))}>
                {name}
              </RemovableChip>
            ))}
            {friends.length === 0 ? (
              <Button size="sm" variant="ghost" onClick={() => setFriends(["Camila Gómez", "Andrés Felipe", "Sofía M."])}>
                <Plus aria-hidden />
                Restaurar ejemplo
              </Button>
            ) : null}
          </div>
        </>
      ) : null}
    </div>
  );
}
