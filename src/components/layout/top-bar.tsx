import { ChevronLeft, X } from "lucide-react";
import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/cn";

type TopBarProps = {
  title: string;
  /** Destino del botón de regreso. Sin valor, no se muestra. */
  backHref?: ComponentProps<typeof Link>["href"];
  /** `back`: flecha a la izquierda; `close`: X (pantallas tipo modal). */
  backIcon?: "back" | "close";
  /** `start`: título junto a la flecha; `center`: título centrado. */
  align?: "start" | "center";
  trailing?: ReactNode;
  className?: string;
};

/** Barra superior de marca para pantallas internas ("Nueva solicitud"). */
export function TopBar({ title, backHref, backIcon = "back", align = "start", trailing, className }: TopBarProps) {
  const Icon = backIcon === "close" ? X : ChevronLeft;
  return (
    <header
      className={cn(
        "relative flex min-h-14 items-center gap-2 bg-brand px-3 pt-[env(safe-area-inset-top)] text-white lg:rounded-b-card",
        className,
      )}
    >
      {backHref ? (
        <Link href={backHref} aria-label={backIcon === "close" ? "Cerrar" : "Volver"} className="grid size-10 shrink-0 place-items-center rounded-full hover:bg-white/10">
          <Icon aria-hidden className="size-5" />
        </Link>
      ) : (
        <span className="size-10 shrink-0" aria-hidden />
      )}
      <h1
        className={cn(
          "min-w-0 flex-1 truncate text-[0.9375rem] font-semibold",
          align === "center" && "absolute inset-x-14 text-center",
        )}
      >
        {title}
      </h1>
      <div className="ml-auto flex shrink-0 items-center pr-1">{trailing}</div>
    </header>
  );
}
