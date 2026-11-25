import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { AuthAside } from "@/components/auth/auth-aside";
import { PhotoBackLink } from "@/components/auth/photo-back-link";
import { Skeleton } from "@/components/ui/skeleton";
import { LoginForm } from "./login-form";

export const metadata: Metadata = {
  title: "Iniciar sesión",
};

// Pantalla "Iniciar sesión" del prototipo: foto de libros arriba, formulario
// sobre fondo índigo y foto de estudiantes abajo. En escritorio, panel lateral.
export default function LoginPage() {
  return (
    <main className="min-h-dvh bg-brand text-white lg:grid lg:grid-cols-2">
      <AuthAside image="/images/auth/estudiantes.jpg" />

      <div className="flex min-h-dvh flex-col lg:justify-center lg:px-12">
        <div className="relative h-[clamp(9.5rem,24dvh,12rem)] shrink-0 overflow-hidden lg:hidden">
          <Image src="/images/auth/libros.jpg" alt="" fill priority sizes="100vw" className="object-cover" />
          <div className="absolute inset-0 bg-gradient-to-b from-black/25 via-transparent to-white/55" />
          <PhotoBackLink />
        </div>

        <div className="relative mx-auto flex w-full max-w-md flex-1 flex-col px-6 lg:flex-none">
          <h1 className="-mt-11 text-[1.75rem] leading-tight font-bold text-ink lg:mt-0 lg:text-3xl lg:text-white">
            Iniciar sesión
          </h1>
          <p className="mt-4 text-xs font-semibold">
            ¿Aún no tienes cuenta?{" "}
            <Link href="/registro" className="underline-offset-2 hover:underline">
              Regístrate
            </Link>
          </p>

          <div className="min-h-8 flex-1 lg:min-h-10 lg:flex-none" aria-hidden />

          <Suspense fallback={<FormSkeleton />}>
            <LoginForm />
          </Suspense>

          <Link
            href="/recuperar"
            className="mt-5 hidden self-center text-xs font-semibold underline-offset-2 hover:underline lg:block"
          >
            ¿Olvidaste la contraseña?
          </Link>
        </div>

        <div className="relative -mt-7 h-[clamp(9rem,22dvh,11.5rem)] shrink-0 overflow-hidden lg:hidden">
          <Image src="/images/auth/estudiantes.jpg" alt="" fill sizes="100vw" className="object-cover object-top" />
          <div className="absolute inset-0 bg-brand/25" />
          <Link
            href="/recuperar"
            className="absolute inset-x-0 top-12 mx-auto w-fit rounded px-2 py-1 text-xs font-semibold text-white underline-offset-2 drop-shadow hover:underline"
          >
            ¿Olvidaste la contraseña?
          </Link>
        </div>
      </div>
    </main>
  );
}

function FormSkeleton() {
  return (
    <div className="flex flex-col gap-5" aria-hidden>
      {[0, 1].map((i) => (
        <div key={i} className="space-y-1.5">
          <Skeleton className="h-3 w-28 bg-white/30" />
          <Skeleton className="h-14 rounded-field bg-white/30" />
        </div>
      ))}
      <Skeleton className="mx-auto mt-6 h-13 w-56 rounded-field bg-white/30" />
    </div>
  );
}
