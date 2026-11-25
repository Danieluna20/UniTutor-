import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { AuthAside } from "@/components/auth/auth-aside";
import { PhotoBackLink } from "@/components/auth/photo-back-link";
import { RegisterForm } from "./register-form";

export const metadata: Metadata = {
  title: "Registrarse",
};

// Pantalla "Registrarse" del prototipo: foto arriba que se funde con el
// fondo claro y el formulario debajo. En escritorio, panel lateral.
export default function RegisterPage() {
  return (
    <main className="min-h-dvh bg-canvas text-ink lg:grid lg:grid-cols-2">
      <AuthAside image="/images/auth/registro.jpg" />

      <div className="flex flex-col lg:max-h-dvh lg:overflow-y-auto lg:px-12 lg:py-12">
        <div className="relative h-[clamp(13rem,34dvh,17rem)] shrink-0 overflow-hidden lg:hidden">
          <Image src="/images/auth/registro.jpg" alt="" fill priority sizes="100vw" className="object-cover object-[50%_25%]" />
          <div className="absolute -inset-px bg-gradient-to-b from-black/20 via-transparent via-40% to-canvas to-95%" />
          <PhotoBackLink />
        </div>

        <div className="relative mx-auto w-full max-w-md px-6 pb-10 lg:my-auto lg:px-0">
          <h1 className="-mt-16 text-[1.75rem] leading-tight font-bold lg:mt-0 lg:text-3xl">Registrarse</h1>
          <p className="mt-3 text-sm font-semibold">Regístrate con tu correo institucional</p>

          <div className="mt-6">
            <RegisterForm />
          </div>

          <p className="mt-5 text-center text-xs font-semibold">
            ¿Tienes una cuenta?{" "}
            <Link href="/login" className="text-brand underline-offset-2 hover:underline">
              Inicia sesión
            </Link>
          </p>
        </div>
      </div>
    </main>
  );
}
