import Link from "next/link";
import { Logo } from "@/components/brand/logo";
import { ButtonLink } from "@/components/ui/button";

// Pantalla de bienvenida ("1 Pantalla" del prototipo).
// Las proporciones verticales siguen el diseño: el logo empieza cerca del
// 28 % de la altura y los botones terminan a un 15 % del borde inferior.
export default function WelcomePage() {
  return (
    <main className="flex min-h-dvh flex-col items-center bg-brand px-gutter pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)] text-white">
      <div className="flex-[28]" aria-hidden />

      <div className="flex flex-col items-center text-center">
        <Logo priority alt="" className="w-[min(60vw,15rem)]" />
        <h1 className="mt-5 text-xl font-bold">UniTutor</h1>
        <p className="mt-1.5 text-xs text-white/90">Conecta, enseña y aprende.</p>
      </div>

      <div className="min-h-12 flex-[16]" aria-hidden />

      <div className="flex w-full max-w-56 flex-col items-center gap-3">
        <ButtonLink href="/registro" variant="light" block className="h-13 rounded-field text-lg">
          Comenzar
        </ButtonLink>
        <p className="text-xs">
          ¿Ya tienes cuenta?{" "}
          <Link href="/login" className="font-bold underline-offset-2 hover:underline">
            Inicia sesión
          </Link>
        </p>
      </div>

      <div className="min-h-8 flex-[15]" aria-hidden />
    </main>
  );
}
