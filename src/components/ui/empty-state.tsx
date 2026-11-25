import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

type EmptyStateProps = {
  icon: ReactNode;
  title: string;
  description?: ReactNode;
  action?: ReactNode;
  className?: string;
};

/** Estado vacío: ícono en círculo índigo, título, texto y acción opcional. */
export function EmptyState({ icon, title, description, action, className }: EmptyStateProps) {
  return (
    <div className={cn("flex flex-col items-center px-6 py-10 text-center", className)}>
      <div className="grid size-22 place-items-center rounded-full bg-brand-soft text-brand [&_svg]:size-10">{icon}</div>
      <h2 className="mt-5 text-[0.9375rem] font-bold text-ink">{title}</h2>
      {description ? <p className="mt-1.5 max-w-xs text-xs leading-relaxed text-muted">{description}</p> : null}
      {action ? <div className="mt-6 w-full max-w-xs">{action}</div> : null}
    </div>
  );
}
