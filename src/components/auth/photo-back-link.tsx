import { ChevronLeft } from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/cn";

/** Flecha blanca para volver, sobre las fotos de las pantallas de acceso. */
export function PhotoBackLink({ href = "/", className }: { href?: string; className?: string }) {
  return (
    <Link
      href={href}
      aria-label="Volver"
      className={cn(
        "absolute top-[max(0.75rem,env(safe-area-inset-top))] left-3 z-10 grid size-10 place-items-center rounded-full text-white drop-shadow hover:bg-black/15",
        className,
      )}
    >
      <ChevronLeft aria-hidden className="size-7" strokeWidth={1.75} />
    </Link>
  );
}
