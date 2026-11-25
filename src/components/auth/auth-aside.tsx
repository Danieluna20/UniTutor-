import Image from "next/image";
import { Logo } from "@/components/brand/logo";

/**
 * Panel izquierdo de las pantallas de acceso en escritorio (desde `lg`).
 * En celular las pantallas muestran sus propias fotos, como en el prototipo.
 */
export function AuthAside({ image }: { image: string }) {
  return (
    <aside aria-hidden className="relative hidden overflow-hidden bg-brand lg:block">
      <Image src={image} alt="" fill sizes="50vw" className="object-cover" priority />
      <div className="absolute inset-0 bg-gradient-to-t from-brand via-brand/60 to-brand/10" />
      <div className="absolute inset-x-0 bottom-0 p-12 text-white">
        <Logo className="w-24" />
        <p className="mt-5 text-3xl font-bold">UniTutor</p>
        <p className="mt-2 max-w-sm text-base text-white/90">
          Conecta, enseña y aprende. Tutorías entre estudiantes de la Universidad de Córdoba.
        </p>
      </div>
    </aside>
  );
}
