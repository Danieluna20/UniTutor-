import { Bell } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { Avatar } from "@/components/ui/avatar";
import { cn } from "@/lib/cn";

type AppHeaderProps = {
  title: string;
  subtitle?: ReactNode;
  /** Nombre para el avatar. Si no se pasa, no se muestra. */
  userName?: string;
  unreadCount?: number;
  notificationsHref?: string;
  /** Contenido bajo el título (p. ej. el selector Modo estudiante / Modo tutor). */
  children?: ReactNode;
  className?: string;
};

/** Encabezado de marca de las pantallas principales ("Hola, Laura"). */
export function AppHeader({
  title,
  subtitle,
  userName,
  unreadCount = 0,
  notificationsHref = "/notificaciones",
  children,
  className,
}: AppHeaderProps) {
  const bellLabel = unreadCount > 0 ? `Notificaciones, ${unreadCount} sin leer` : "Notificaciones";
  return (
    <header className={cn("bg-brand px-gutter pt-[max(1.25rem,env(safe-area-inset-top))] pb-4 text-white lg:rounded-b-card", className)}>
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h1 className="truncate text-xl font-bold">{title}</h1>
          {subtitle ? <p className="mt-0.5 truncate text-2xs text-white/80">{subtitle}</p> : null}
        </div>
        <div className="flex shrink-0 items-center gap-3">
          <Link href={notificationsHref} aria-label={bellLabel} className="relative grid size-10 place-items-center rounded-full hover:bg-white/10">
            <Bell aria-hidden className="size-5" />
            {unreadCount > 0 ? (
              <span
                aria-hidden
                className="absolute top-1 right-1 grid min-w-4 place-items-center rounded-full bg-star px-1 text-[0.625rem] leading-4 font-bold text-ink"
              >
                {unreadCount > 9 ? "9+" : unreadCount}
              </span>
            ) : null}
          </Link>
          {userName ? <Avatar name={userName} tone="on-brand" /> : null}
        </div>
      </div>
      {children ? <div className="mt-4">{children}</div> : null}
    </header>
  );
}
