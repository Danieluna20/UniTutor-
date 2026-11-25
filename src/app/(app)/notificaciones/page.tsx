import { Bell, BellRing, CalendarCheck, CircleX, HandCoins, MapPin, Sparkles, UserPlus } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense, type ReactNode } from "react";
import { AppShell } from "@/components/layout/app-shell";
import { TopBar } from "@/components/layout/top-bar";
import { LiveRefresh } from "@/components/live-refresh";
import { EmptyState } from "@/components/ui/empty-state";
import { CardSkeleton } from "@/components/ui/skeleton";
import { getMyProfile } from "@/lib/auth/session";
import { cn } from "@/lib/cn";
import { getNotifications, notificationHref } from "@/lib/data/notifications";
import { formatDayMonth, formatTime } from "@/lib/format";
import type { Database } from "@/lib/supabase/database.types";
import { MarkRead } from "./mark-read";

export const metadata: Metadata = {
  title: "Notificaciones",
};

const ICONS: Record<Database["public"]["Enums"]["notification_type"], ReactNode> = {
  nueva_solicitud: <BellRing aria-hidden />,
  nueva_oferta: <HandCoins aria-hidden />,
  oferta_aceptada: <CalendarCheck aria-hidden />,
  oferta_no_elegida: <CircleX aria-hidden />,
  invitacion: <UserPlus aria-hidden />,
  invitacion_respondida: <UserPlus aria-hidden />,
  sesion_confirmada: <CalendarCheck aria-hidden />,
  lugar_actualizado: <MapPin aria-hidden />,
  solicitud_cancelada: <CircleX aria-hidden />,
  sesion_cancelada: <CircleX aria-hidden />,
};

export default function NotificationsPage() {
  return (
    <AppShell>
      <TopBar title="Notificaciones" backHref="/inicio" />
      <Suspense fallback={<div className="space-y-3 px-gutter py-5 lg:px-0"><CardSkeleton /><CardSkeleton /></div>}>
        <List />
      </Suspense>
    </AppShell>
  );
}

async function List() {
  const profile = await getMyProfile();
  const items = await getNotifications(profile.id);
  const unread = items.filter((n) => n.read_at === null).length;

  return (
    <div className="px-gutter py-5 lg:px-0">
      <LiveRefresh channel={`avisos-${profile.id}`} watch={[{ table: "notifications", filter: `user_id=eq.${profile.id}` }]} />
      <MarkRead unread={unread} />
      {items.length === 0 ? (
        <EmptyState icon={<Bell />} title="No tienes notificaciones" description="Aquí verás las alertas de solicitudes, ofertas y cambios en tus tutorías." />
      ) : (
        <ul className="overflow-hidden rounded-card border border-line bg-surface shadow-card">
          {items.map((n) => (
            <li key={n.id} className="border-b border-line last:border-b-0">
              <Link href={notificationHref(n)} className={cn("flex gap-3 p-4 hover:bg-canvas", n.read_at === null && "bg-brand-soft/60")}>
                <span className="grid size-10 shrink-0 place-items-center rounded-full bg-brand-soft text-brand [&_svg]:size-5">{ICONS[n.type]}</span>
                <span className="min-w-0 flex-1">
                  <span className="flex items-start justify-between gap-2">
                    <span className="text-sm font-semibold text-ink">{n.title}</span>
                    {n.read_at === null ? <span className="mt-1.5 size-2 shrink-0 rounded-full bg-brand" aria-label="Sin leer" /> : null}
                  </span>
                  {n.body ? <span className="mt-0.5 block truncate text-xs text-ink-soft">{n.body}</span> : null}
                  <span className="mt-1 flex items-center gap-2 text-2xs text-muted">
                    {formatDayMonth(n.created_at)} · {formatTime(n.created_at)}
                    {n.possible_match ? (
                      <span className="inline-flex items-center gap-0.5 font-semibold text-success-strong">
                        <Sparkles aria-hidden className="size-3" /> Posible coincidencia
                      </span>
                    ) : null}
                  </span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
