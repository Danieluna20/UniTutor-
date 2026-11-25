import { Check, X } from "lucide-react";
import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/cn";

const chipBase =
  "inline-flex h-8 items-center gap-1.5 rounded-full border px-3.5 text-xs font-medium whitespace-nowrap transition-colors";

/** Chip informativo o enlace ("Cálculo Diferencial" en Asignaturas populares). */
export function Chip({ href, className, children }: { href?: ComponentProps<typeof Link>["href"]; className?: string; children: ReactNode }) {
  const classes = cn(chipBase, "border-line bg-surface text-ink-soft", href && "hover:border-brand hover:text-brand", className);
  return href ? (
    <Link href={href} className={classes}>
      {children}
    </Link>
  ) : (
    <span className={classes}>{children}</span>
  );
}

type ToggleChipProps = Omit<ComponentProps<"button">, "type"> & {
  selected: boolean;
};

/** Chip seleccionable ("Explicó claro", días de disponibilidad, filtros). */
export function ToggleChip({ selected, className, children, ...props }: ToggleChipProps) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      className={cn(
        chipBase,
        "[&_svg]:size-3.5",
        selected ? "border-brand bg-brand text-white" : "border-line bg-surface text-ink-soft hover:border-brand-muted",
        className,
      )}
      {...props}
    >
      {selected ? <Check aria-hidden strokeWidth={3} /> : null}
      {children}
    </button>
  );
}

type RemovableChipProps = {
  children: string;
  onRemove: () => void;
  className?: string;
};

/** Chip con botón para quitar ("Camila Gómez ×" en invitados). */
export function RemovableChip({ children, onRemove, className }: RemovableChipProps) {
  return (
    <span className={cn(chipBase, "border-transparent bg-brand-soft pr-1.5 text-brand", className)}>
      {children}
      <button
        type="button"
        onClick={onRemove}
        aria-label={`Quitar a ${children}`}
        className="grid size-5 place-items-center rounded-full hover:bg-brand-muted/60"
      >
        <X aria-hidden className="size-3.5" />
      </button>
    </span>
  );
}
