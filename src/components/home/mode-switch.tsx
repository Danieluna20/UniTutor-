"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { SegmentedControl } from "@/components/ui/segmented-control";

const MODES = [
  { value: "estudiante", label: "Modo estudiante" },
  { value: "tutor", label: "Modo tutor" },
] as const;

type Mode = (typeof MODES)[number]["value"];

/** Selector "Modo estudiante / Modo tutor" para quienes tienen ambos roles. */
export function ModeSwitch({ current }: { current: Mode }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  return (
    <div aria-busy={pending || undefined} className={pending ? "opacity-80" : undefined}>
      <SegmentedControl
        label="Modo de uso"
        options={MODES}
        value={current}
        onChange={(mode) => {
          if (mode === current) return;
          startTransition(() => router.push(mode === "tutor" ? "/inicio/tutor" : "/inicio"));
        }}
      />
    </div>
  );
}
