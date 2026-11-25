"use client";

import { BookOpen, House, User, type LucideIcon } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Logo } from "@/components/brand/logo";
import { cn } from "@/lib/cn";

type NavItem = { href: string; label: string; icon: LucideIcon };

export const NAV_ITEMS: readonly NavItem[] = [
  { href: "/inicio", label: "Inicio", icon: House },
  { href: "/tutorias", label: "Mis tutorías", icon: BookOpen },
  { href: "/perfil", label: "Perfil", icon: User },
];

function isActive(pathname: string, href: string) {
  return pathname === href || pathname.startsWith(`${href}/`);
}

/**
 * Navegación principal. En celular es la barra inferior del prototipo;
 * desde `lg` se convierte en una barra lateral.
 */
export function AppNav({ current }: { current?: string }) {
  const pathname = usePathname();
  const active = current ?? pathname;

  return (
    <>
      {/* Barra inferior (celular y tablet) */}
      <nav
        aria-label="Principal"
        className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-surface/95 pb-[env(safe-area-inset-bottom)] backdrop-blur lg:hidden"
      >
        <ul className="mx-auto grid max-w-xl grid-cols-3">
          {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
            const on = isActive(active, href);
            return (
              <li key={href}>
                <Link
                  href={href}
                  aria-current={on ? "page" : undefined}
                  className={cn(
                    "flex h-16 flex-col items-center justify-center gap-1 text-2xs font-medium transition-colors",
                    on ? "text-brand" : "text-subtle hover:text-ink-soft",
                  )}
                >
                  <Icon aria-hidden className="size-5" fill={on ? "currentColor" : "none"} fillOpacity={on ? 0.15 : 0} />
                  {label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* Barra lateral (escritorio) */}
      <nav aria-label="Principal" className="fixed inset-y-0 left-0 z-30 hidden w-60 flex-col border-r border-line bg-surface px-4 py-6 lg:flex">
        <Link href="/inicio" className="flex items-center gap-2.5 px-2">
          <Logo className="w-9" />
          <span className="text-lg font-bold text-ink">UniTutor</span>
        </Link>
        <ul className="mt-8 space-y-1">
          {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
            const on = isActive(active, href);
            return (
              <li key={href}>
                <Link
                  href={href}
                  aria-current={on ? "page" : undefined}
                  className={cn(
                    "flex h-11 items-center gap-3 rounded-control px-3 text-sm font-medium transition-colors",
                    on ? "bg-brand-soft text-brand" : "text-muted hover:bg-canvas hover:text-ink",
                  )}
                >
                  <Icon aria-hidden className="size-5" />
                  {label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </>
  );
}
