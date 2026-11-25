import { cn } from "@/lib/cn";

export function initials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  return ((parts[0]?.[0] ?? "") + (parts[1]?.[0] ?? "")).toUpperCase();
}

type AvatarProps = {
  name: string;
  size?: "sm" | "md" | "lg" | "xl";
  /** `soft`: índigo claro; `solid`: índigo; `on-brand`: sobre encabezados de marca. */
  tone?: "soft" | "solid" | "on-brand";
  shape?: "circle" | "rounded";
  className?: string;
};

const sizes = {
  sm: "size-8 text-2xs",
  md: "size-10 text-sm",
  lg: "size-14 text-lg",
  xl: "size-16 text-xl",
};

const tones = {
  soft: "bg-brand-soft text-brand",
  solid: "bg-brand text-white",
  "on-brand": "border-2 border-white/70 bg-white/15 text-white",
};

/** Avatar con iniciales ("LG"). El nombre completo queda para lectores de pantalla. */
export function Avatar({ name, size = "md", tone = "soft", shape = "circle", className }: AvatarProps) {
  return (
    <span
      role="img"
      aria-label={name}
      className={cn(
        "inline-grid shrink-0 place-items-center font-bold select-none",
        shape === "circle" ? "rounded-full" : "rounded-2xl",
        sizes[size],
        tones[tone],
        className,
      )}
    >
      <span aria-hidden>{initials(name)}</span>
    </span>
  );
}
