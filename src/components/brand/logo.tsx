import Image from "next/image";
import { cn } from "@/lib/cn";

type LogoProps = {
  className?: string;
  /** Texto alternativo. Vacío cuando el nombre "UniTutor" ya aparece al lado. */
  alt?: string;
  priority?: boolean;
};

/** Logo de UniTutor (burbujas con la U y el birrete). Generado con `npm run icons`. */
export function Logo({ className, alt = "", priority = false }: LogoProps) {
  return (
    <Image
      src="/brand/logo.svg"
      alt={alt}
      width={584}
      height={512}
      priority={priority}
      unoptimized
      className={cn("h-auto select-none", className)}
    />
  );
}
