# UniTutor

Tutorías entre estudiantes de la Universidad de Córdoba: un estudiante pide ayuda en una asignatura, los tutores de su carrera de semestres superiores reciben la alerta, uno acepta con su tarifa por hora y el costo se divide entre los amigos que se unan.

Stack: Next.js 16 (App Router) · TypeScript · Tailwind CSS v4 · Supabase (Auth, Postgres con RLS, Realtime) · PWA instalable.

El plan por fases, las decisiones de producto y los tokens de diseño están en [docs/PLAN.md](docs/PLAN.md). Las capturas del prototipo están en [Diseño/](Diseño/).

## Requisitos

- Node.js 20.9 o superior (probado con Node 26) y npm.
- Un proyecto de Supabase (se necesita desde la Fase 1).

## Ejecutar en local

```bash
npm install
cp .env.example .env.local   # en PowerShell: Copy-Item .env.example .env.local
npm run dev
```

Abre http://localhost:3000.

- `/` — pantalla de bienvenida.
- `/componentes` — galería de componentes base (solo en desarrollo).

## Probar en el celular

1. Conecta el celular a la misma red Wi-Fi que el computador.
2. Ejecuta `npm run dev:lan`.
3. En la consola aparece una línea `Network: http://192.168.x.x:3000`. Abre esa dirección en el navegador del celular.
4. La primera vez, Windows pregunta si Node.js puede usar la red: permite el acceso en **redes privadas**.

Si la página no carga, revisa que la red Wi-Fi esté marcada como "Privada" en Windows y que el celular no esté usando datos móviles.

## Scripts

| Comando | Qué hace |
|---|---|
| `npm run dev` | Servidor de desarrollo en `localhost:3000` |
| `npm run dev:lan` | Servidor de desarrollo accesible desde otros dispositivos de la red |
| `npm run build` | Compilación de producción |
| `npm run start` / `start:lan` | Sirve la compilación de producción |
| `npm run lint` | ESLint |
| `npm run typecheck` | Genera los tipos de rutas y revisa TypeScript |
| `npm run icons` | Regenera el logo y los íconos de la PWA desde `scripts/generate-icons.mjs` |

## App instalable (PWA)

- El manifest está en `src/app/manifest.ts` y los íconos en `public/icons/`.
- El service worker (`public/sw.js`) solo se registra en producción y muestra `public/offline.html` cuando no hay conexión.
- Instalar en el celular requiere HTTPS, así que se prueba en el despliegue de Vercel. En el computador se puede probar con `npm run build` y `npm run start`: Chrome muestra el ícono de instalar en la barra de direcciones.

## Estructura

```
src/
  app/                 rutas (App Router), manifest, íconos, páginas de error
  components/
    ui/                componentes base (botón, campos, tarjeta, insignia, chip…)
    layout/            encabezado, barra superior, navegación, marco de pantallas
    brand/             logo
    pwa/               registro del service worker
  lib/                 utilidades (cn, carreras)
supabase/migrations/   esquema de la base de datos
docs/PLAN.md           plan del MVP
```

## Base de datos (Supabase)

El esquema está en `supabase/migrations/`. Se trabaja directamente contra un proyecto de Supabase en la nube (no hace falta Docker).

1. Crea un proyecto gratuito en [supabase.com](https://supabase.com) y guarda la contraseña de la base de datos.
2. En *Project Settings → API Keys* copia la URL, la clave pública (*publishable*) y la clave secreta (*secret*) en `.env.local`.
3. Conecta el CLI con tu cuenta y con el proyecto (una sola vez; ambos comandos son interactivos):
   ```bash
   npx supabase login
   npx supabase link
   ```
4. Aplica las migraciones, genera los tipos de TypeScript y carga los datos de ejemplo:
   ```bash
   npm run db:push
   npm run db:types
   npm run seed
   ```

| Comando | Qué hace |
|---|---|
| `npm run db:push` | Aplica las migraciones pendientes al proyecto vinculado |
| `npm run db:types` | Regenera `src/lib/supabase/database.types.ts` desde la base |
| `npm run seed` | Borra y vuelve a crear las cuentas y datos de ejemplo (`@unitutor.test`) |
| `npm run seed:clean` | Borra los datos de ejemplo y deshabilita el dominio de prueba. Úsalo antes de abrir la app a usuarios reales |
| `npm run verify:rls` | Comprueba, con las cuentas de ejemplo, que cada usuario solo vea lo que le corresponde (solo lee) |

Para cambiar la base de datos se crea un archivo nuevo en `supabase/migrations/` (nunca se edita uno ya aplicado) y se ejecutan `npm run db:push` y `npm run db:types`.

### Configuración de Auth

`supabase/config.toml` declara solo lo que la app necesita de Supabase Auth: las URL a las que vuelven los enlaces de los correos (localhost y la red local), la contraseña mínima y la confirmación de correo. Para aplicarla:

```bash
npx supabase config diff   # ver qué cambiaría
npx supabase config push   # aplicar
```

Las plantillas de correo en español (`supabase/templates/`) quedan comentadas en `config.toml`: en el plan gratuito Supabase solo permite cambiarlas cuando hay un servidor de correo propio (SMTP). Además, sin SMTP propio Supabase solo envía correos a los miembros del equipo del proyecto, así que para registros reales hace falta configurarlo.

Las cuentas de ejemplo comparten la contraseña `SEED_USER_PASSWORD` de `.env.local`. El script imprime la lista de cuentas y qué caso muestra cada una (estudiante con sesión confirmada, tutor con alertas, estados vacíos, etc.).

## Despliegue en Vercel

Se completa en la Fase 8. En resumen: importar el repositorio en Vercel, copiar las variables de `.env.example` en *Settings → Environment Variables* y desplegar.
