# UniTutor

Tutorías entre estudiantes de la Universidad de Córdoba. Un estudiante pide ayuda en una asignatura; los tutores de esa carrera con semestre mayor reciben la alerta (en la app y por correo); cada tutor acepta fijando su tarifa por hora; el estudiante elige y el costo se divide en partes iguales entre los amigos que se unan. El lugar se acuerda dentro de la app o por WhatsApp.

Stack: Next.js 16 (App Router, Cache Components) · TypeScript · Tailwind CSS v4 · Supabase (Auth, Postgres con RLS, Realtime) · PWA instalable · interfaz en español.

El plan, las decisiones de producto y los tokens de diseño están en [docs/PLAN.md](docs/PLAN.md). Las capturas del prototipo están en [Diseño/](Diseño/).

## Qué hace la app

| Pantalla | Ruta | Quién |
|---|---|---|
| Bienvenida, iniciar sesión, registrarse (carrera, semestre, rol), recuperar contraseña | `/`, `/login`, `/registro`, `/recuperar` | Visitantes |
| Inicio del estudiante: solicitudes activas, próximas sesiones, invitaciones, asignaturas populares | `/inicio` | Estudiante / ambos |
| Nueva solicitud: carrera, asignatura en texto libre, tema, fecha y hora, duración, invitar amigos | `/solicitudes/nueva` | Estudiante / ambos |
| Estado de la solicitud: tutores notificados, ofertas recibidas, elegir tutor, cancelar, responder invitación | `/solicitudes/[id]` | Organizador e invitados |
| Inicio del tutor: solicitudes para ti, filtros por asignatura, "posible coincidencia" | `/inicio/tutor` | Tutor / ambos |
| Detalle para el tutor: aceptar con tarifa por hora, total a recibir, retirar oferta | `/inicio/tutor/solicitudes/[id]` | Tutores alertados |
| Sesión confirmada: tutor, asignatura, tema, lugar, hora, costo dividido, WhatsApp, recordatorio, finalizar | `/sesiones/[id]` | Tutor y participantes |
| Mis tutorías (próximas e historial), notificaciones, perfil (WhatsApp, asignaturas, tarifa) | `/tutorias`, `/notificaciones`, `/perfil` | Todos |

Reglas principales (en la base de datos, con RLS):

- Solo correos institucionales (`@correo.unicordoba.edu.co`, configurable).
- Al crear una solicitud se alerta a los tutores de **esa carrera con semestre mayor** al del solicitante. No se filtra por asignatura: si el tutor declaró asignaturas, se marca "posible coincidencia" (sin tildes ni mayúsculas).
- Costo por persona = tarifa × duración ÷ (organizador + invitados que aceptaron + pendientes), redondeado hacia arriba.
- El teléfono solo lo ven los integrantes de una sesión confirmada.

## Requisitos

- Node.js 20.9 o superior (probado con Node 26) y npm.
- Un proyecto de Supabase (plan gratuito).

## Ejecutar en local

```bash
npm install
cp .env.example .env.local   # en PowerShell: Copy-Item .env.example .env.local
# completar las claves de Supabase en .env.local (ver "Base de datos")
npm run dev
```

Abre http://localhost:3000. En desarrollo también está `/componentes`, la galería de componentes base.

### Probar en el celular

1. Conecta el celular a la misma red Wi-Fi que el computador.
2. Ejecuta `npm run dev:lan`.
3. Abre en el celular la dirección `Network: http://…:3000` que aparece en la consola.
4. La primera vez, Windows pregunta si Node.js puede usar la red: permite el acceso en **redes privadas**.

## Guion de demostración

Ejecuta `npm run seed` antes de presentar: deja los datos de ejemplo en un estado conocido. Todas las cuentas usan la contraseña `SEED_USER_PASSWORD` de `.env.local`.

1. **Estudiante** — entra como `laura@unitutor.test`. En el inicio verás una solicitud con una oferta y una sesión confirmada. Abre "Modelo relacional": Andrés aceptó a $20.000/h, dividido entre 4 son $5.000 c/u. Pulsa **Elegir a Andrés M.** → sesión confirmada, elige el lugar (Biblioteca) y muestra el botón de WhatsApp.
2. **Nueva solicitud** — "Pedir tutoría", escribe la asignatura, invita a `camila@unitutor.test` y publica: verás los tutores notificados.
3. **Tutor** — cierra sesión (Perfil → Cerrar sesión) y entra como `andres@unitutor.test` (rol "ambos"): cambia a **Modo tutor**, mira las solicitudes con "posible coincidencia", abre una y **acepta con tu tarifa**.
4. **Notificaciones** — la campana muestra las alertas; las pantallas se actualizan solas (Supabase Realtime).
5. **Estados vacíos** — `sara@unitutor.test` (estudiante sin solicitudes) y `tomas@unitutor.test` (tutor de Química sin alertas).

## Scripts

| Comando | Qué hace |
|---|---|
| `npm run dev` / `dev:lan` | Servidor de desarrollo (solo este equipo / toda la red local) |
| `npm run build` · `start` · `start:lan` | Compilación y servidor de producción |
| `npm run lint` · `typecheck` | ESLint y TypeScript |
| `npm run db:push` | Aplica las migraciones pendientes al proyecto de Supabase vinculado |
| `npm run db:types` | Regenera `src/lib/supabase/database.types.ts` |
| `npm run seed` | Borra y vuelve a crear las cuentas y datos de ejemplo (`@unitutor.test`) |
| `npm run seed:clean` | Borra los datos de ejemplo y deshabilita el dominio de prueba (antes de abrir a usuarios reales) |
| `npm run verify:rls` | Comprueba con las cuentas de ejemplo que cada usuario solo vea lo suyo (solo lee) |
| `npm run icons` | Regenera el logo y los íconos de la PWA |

## Base de datos (Supabase)

Se trabaja directamente contra un proyecto de Supabase en la nube (no hace falta Docker).

1. Crea un proyecto en [supabase.com](https://supabase.com) y guarda la contraseña de la base de datos.
2. En *Project Settings → API Keys* copia la URL, la clave pública (*publishable*) y la secreta (*secret*) en `.env.local`.
3. Conecta el CLI (una sola vez, interactivo): `npx supabase login` y `npx supabase link`.
4. `npm run db:push`, `npm run db:types` y `npm run seed`.

Para cambiar la base de datos se crea un archivo nuevo en `supabase/migrations/` (nunca se edita uno ya aplicado) y se vuelve a ejecutar `db:push` y `db:types`.

### Auth y correos

- `supabase/config.toml` declara solo lo que la app necesita de Supabase Auth (URL de retorno de los enlaces, contraseña mínima, confirmación de correo). Se aplica con `npx supabase config diff` y `npx supabase config push`.
- **SMTP:** sin un servidor de correo propio, Supabase solo envía correos a los miembros del equipo del proyecto, así que los estudiantes no recibirían el enlace de confirmación. Configura un SMTP (Gmail con contraseña de aplicación, Brevo, Resend…) en *Authentication → Emails → SMTP* de Supabase **y** en las variables `SMTP_*` de la app (alertas a tutores e invitaciones). Con SMTP propio también se pueden activar las plantillas en español de `supabase/templates/` (descomentarlas en `config.toml`).
- Sin `SMTP_HOST`, la app escribe en la consola los correos que enviaría. Nunca envía a dominios de prueba como `unitutor.test`.

## App instalable (PWA)

- Manifest en `src/app/manifest.ts`, íconos en `public/icons/`, service worker en `public/sw.js` (solo producción; muestra `public/offline.html` sin conexión).
- Instalar en el celular requiere HTTPS (despliegue en Vercel). En el computador: `npm run build` y `npm run start`, y Chrome muestra el ícono de instalar.

## Despliegue en Vercel

1. Sube el repositorio a GitHub e impórtalo en [vercel.com](https://vercel.com) (*Add New → Project*). Vercel detecta Next.js solo.
2. En *Settings → Environment Variables* agrega las de `.env.example`: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_SECRET_KEY`, `NEXT_PUBLIC_SITE_URL` (la URL de Vercel), `NEXT_PUBLIC_ALLOWED_EMAIL_DOMAINS` y, si tienes, las `SMTP_*`.
3. Despliega. Luego agrega la URL de Vercel en `supabase/config.toml` (`site_url` y `additional_redirect_urls`, p. ej. `https://tu-app.vercel.app/**`) y ejecuta `npx supabase config push` para que los enlaces de los correos vuelvan a la app.

## Estructura

```
src/
  app/                 rutas: (auth) acceso, (app) pantallas con sesión, auth/ enlaces de correo
  components/          ui/ base, layout/, requests/, home/, auth/, brand/, pwa/, live-refresh, whatsapp-link
  lib/
    auth/ requests/ tutor/ sessions/ profile/ notifications/   validaciones y acciones del servidor
    data/              consultas a Supabase por pantalla
    email/             envío de correos (SMTP)
    supabase/          clientes (navegador, servidor, admin) y tipos generados
    format.ts cost.ts subjects.ts careers.ts
supabase/
  migrations/          esquema, RLS y funciones
  templates/           correos de Auth en español
scripts/               seed.ts, verify-rls.ts, generate-icons.mjs
```
