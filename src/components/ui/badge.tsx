import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

export type BadgeTone = "warning" | "success" | "brand" | "neutral" | "danger";

const tones: Record<BadgeTone, { badge: string; dot: string }> = {
  warning: { badge: "border-warning-line bg-warning-soft text-warning", dot: "bg-warning-dot" },
  success: { badge: "border-success-line bg-success-soft text-success-strong", dot: "bg-success" },
  brand: { badge: "border-transparent bg-brand-soft text-brand", dot: "bg-brand" },
  neutral: { badge: "border-line bg-canvas text-muted", dot: "bg-subtle" },
  danger: { badge: "border-danger/20 bg-danger-soft text-danger", dot: "bg-danger" },
};

type BadgeProps = {
  tone?: BadgeTone;
  /** Punto de color antes del texto ("● Buscando tutor"). */
  dot?: boolean;
  className?: string;
  children: ReactNode;
};

export function Badge({ tone = "neutral", dot = false, className, children }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-2xs font-semibold whitespace-nowrap",
        tones[tone].badge,
        className,
      )}
    >
      {dot ? <span aria-hidden className={cn("size-1.5 rounded-full", tones[tone].dot)} /> : null}
      {children}
    </span>
  );
}
