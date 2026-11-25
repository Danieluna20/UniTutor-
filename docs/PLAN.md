# UniTutor · Plan del MVP

Tutorías entre estudiantes de la Universidad de Córdoba.
Stack: Next.js (App Router, última estable) + TypeScript + Tailwind v4 + Supabase (Auth, Postgres con RLS, Realtime). PWA instalable, mobile-first, interfaz en español.

Fuente de diseño: las 9 capturas en `Diseño/` (el link de Figma no venía en la solicitud).

---

## 1. Tokens de diseño (muestreados de las capturas)

La paleta del prototipo coincide con la escala de Tailwind (Indigo / Emerald / Amber / Gray). Se definen como tokens semánticos en `@theme` (Tailwind v4):

| Token | Valor | Uso en el prototipo |
|---|---|---|
| `brand` / `brand-strong` | `#4F46E5` / `#4338CA` | Encabezados, botones primarios, splash / selector de modo y hover |
| `brand-soft` / `brand-muted` | `#EEF2FF` / `#C7D2FE` | Chips, cajas informativas, círculos de estados vacíos / bordes suaves |
| `success` / `success-strong` | `#059669` / `#047857` | "Aceptar tutoría", precios, banner / texto pequeño y hover |
| `success-soft` / `success-tint` / `success-line` | `#ECFDF5` / `#D1FAE5` / `#A7F3D0` | Insignia "Confirmada", círculo del check |
| `warning` / `warning-dot` | `#B45309` / `#F59E0B` | Texto y punto de "Buscando tutor" |
| `warning-soft` / `warning-line` | `#FFFBEB` / `#FDE68A` | Caja "Buscando tutor" |
| `danger` / `danger-soft` | `#DC2626` / `#FEF2F2` | "Cancelar solicitud / sesión", errores |
| `star` | `#FBBF24` | Estrellas |
| `ink` / `ink-soft` / `muted` / `subtle` | `#111827` / `#374151` / `#6B7280` / `#9CA3AF` | Texto principal, secundario, ayudas, marcadores |
| `line` | `#E5E7EB` | Bordes de tarjetas y campos |
| `canvas` / `surface` | `#F9FAFB` / `#FFFFFF` | Fondo de la app / tarjetas |
| `field` | `#ECECEC` | Campos y botón "Comenzar" de las pantallas de acceso |
| `whatsapp` | `#25D366` | Botón de WhatsApp |

Tipografía: Inter (400/500/600/700). Margen lateral 20 px, botón principal 56 px de alto, campos 44 px, radios de 12 px en tarjetas y botones y de 8 px en campos, chips redondos.

Ajustes de accesibilidad: el rojo del prototipo (`#EF4444`) y el verde en texto pequeño (`#059669`) no alcanzan el contraste AA de 4,5:1 sobre blanco. Por eso se usan `#DC2626` y `#047857` para texto. El verde original se mantiene en botones y montos grandes.

## 2. Ajustes del prototipo para cumplir los requisitos

| En el prototipo | En el MVP | Motivo |
|---|---|---|
| "Asignatura" es un desplegable | Campo de texto (3–80 caracteres, con trim) | Requisito: no hay tabla de asignaturas |
| Pestaña "Chats", botón "Ir al chat" | Botón de WhatsApp (wa.me con mensaje prellenado) | Sin chat propio |
| Barra inferior distinta por modo (Agenda, Ingresos) | Inicio · Mis tutorías · Perfil en ambos modos | Igual que las pantallas más recientes del prototipo |
| Sugerencias de temas (chips) | Fuera | Requieren catálogo de asignaturas |
| Disponibilidad (días y franjas) | Fuera del MVP | No está en el modelo de datos pedido |
| "Tutor verificado" | "Tutor" + número de tutorías completadas | No hay proceso de verificación |
| Calificación + "¡Gracias!" | Fase 7 opcional | No está en el flujo ni en los datos pedidos |
| "Agregar recordatorio" | Descarga un archivo .ics para el calendario | Barato y sin notificaciones push |

En escritorio y tablet: la barra inferior pasa a ser una barra lateral/superior y las listas se muestran en cuadrícula (2–3 columnas), sin estirar los formularios.

## 3. Decisiones de producto (por confirmar)

1. **Asignación del tutor:** cada tutor alertado "acepta" fijando su tarifa por hora (eso crea una oferta). El estudiante ve las ofertas con el costo por persona y elige una; ahí nace la sesión confirmada. El prototipo lo sugiere: "La tarifa la fija cada tutor. Verás el valor antes de confirmar". Alternativa: el primer tutor que acepta queda asignado.
2. **Costo dividido:** `tarifa × duración ÷ personas`, contando al organizador, a los invitados que aceptaron y a los pendientes (como el prototipo: "Dividido entre 4" con una persona pendiente). Los que rechazan no cuentan. Se redondea hacia arriba al peso.
3. **Límites:** máximo 6 personas por tutoría; duración 1 h, 1,5 h o 2 h; tarifa entre $5.000 y $200.000 por hora; máximo 5 solicitudes abiertas por estudiante (evita correos masivos); fecha entre ahora y 60 días.
4. **Posible coincidencia:** tras quitar tildes, mayúsculas y espacios repetidos, las asignaturas son iguales o una contiene a la otra ("Bases de datos" ~ "Bases de Datos I").
5. **Invitar amigos:** por correo institucional, desde el formulario de la solicitud o desde la sesión confirmada. Si el amigo no tiene cuenta, recibe un correo para registrarse y la invitación se le asigna al crear la cuenta.
6. **Correo institucional:** dominio `correo.unicordoba.edu.co` (configurable en la tabla `allowed_email_domains`). Los datos de ejemplo usan `unitutor.test` y a ese dominio nunca se envían correos.
7. **WhatsApp:** el número solo se le entrega a los integrantes de una sesión confirmada.

## 4. Modelo de datos

Migración: [`supabase/migrations/20261124000000_esquema_inicial.sql`](../supabase/migrations/20261124000000_esquema_inicial.sql)

| Tabla | Contenido |
|---|---|
| `careers` | Las 13 carreras (fija, solo lectura) |
| `profiles` | Nombre, carrera, semestre, rol, teléfono opcional, tarifa sugerida. Correo y teléfono no se exponen en lecturas normales |
| `tutor_subjects` | Asignaturas del tutor en texto libre + versión normalizada |
| `requests` | `career_id`, `subject_text`, `topic`, descripción, fecha/hora, duración, estado (`abierta`, `asignada`, `cancelada`) |
| `offers` | Tarifa por hora del tutor; estado (`pendiente`, `aceptada`, `no_elegida`, `retirada`) |
| `sessions` | 1 a 1 con la solicitud: tutor, tarifa, duración, costo total, lugar, estado |
| `session_participants` | Organizador e invitados. Cuelga de la solicitud para poder invitar desde el inicio; el tutor ve el tamaño del grupo antes de aceptar |
| `notifications` | Alertas y avisos en la app (campana, en tiempo real). Además define qué solicitudes puede ver cada tutor |
| `allowed_email_domains` | Dominios permitidos para registrarse |

Tablas adicionales a las pedidas: `notifications` (necesaria para la alerta dentro de la app) y `allowed_email_domains`.

Lógica en la base de datos:
- Al registrarse: valida el dominio, crea el perfil y vincula invitaciones previas.
- Al crear una solicitud: copia el semestre del solicitante y genera la alerta para cada tutor de esa carrera con semestre mayor y correo confirmado, marcando "posible coincidencia". No filtra por asignatura.
- Acciones como RPC transaccionales: `make_offer`, `withdraw_offer`, `accept_offer`, `invite_participant`, `respond_invitation`, `remove_participant`, `set_session_location`, `cancel_request`, `cancel_session`, `complete_session`, `get_session_contacts`, `get_my_profile`, `get_tutor_stats`, `popular_subjects`.

El esquema se probó en Postgres (PGlite) con un `auth` simulado: la migración se aplica sin errores y pasan 49 comprobaciones de flujo y de RLS (alertas por carrera y semestre, visibilidad, invitaciones, ofertas, sesión, teléfonos, cancelación).

## 5. Fases

Cada fase termina con: commits pequeños (uno por pantalla o funcionalidad), instrucciones para probar en el computador y en el celular, y una pausa hasta tu visto bueno.

| Fase | Entrega | Pantallas del prototipo |
|---|---|---|
| **0. Base** | Proyecto Next.js, tokens, Inter, componentes base (botón, campo, select, tarjeta, insignia, chip, estado vacío, esqueleto de carga, aviso de error, barra de navegación), manifest PWA, íconos, service worker, `.env.example` | 1 Pantalla (splash) |
| **1. Datos** | Migración aplicada en Supabase, script `npm run seed` con usuarios y solicitudes de ejemplo, tipos TypeScript generados | — |
| **2. Acceso** | Registro (carrera, semestre, rol), confirmación de correo, inicio de sesión, recuperar contraseña, rutas protegidas | Iniciar sesión, Registrarse |
| **3. Estudiante** | Inicio con solicitudes activas y próximas sesiones, nueva solicitud con invitación de amigos, estado de la solicitud, mis tutorías | Inicio del estudiante (+ vacío), Nueva solicitud, Solicitud enviada, Mis tutorías (+ vacío) |
| **4. Tutor y alertas** | Solicitudes para ti con filtros y "posible coincidencia", detalle, aceptar con tarifa, campana en tiempo real, correo a tutores | Inicio tutor (+ vacío), Detalle de solicitud, Mensaje de confirmación |
| **5. Sesión** | Ofertas recibidas y elección del tutor, invitaciones (aceptar/rechazar), costo por persona, sesión confirmada para estudiante y tutor, lugar de encuentro, WhatsApp, recordatorio .ics, cancelar y finalizar | Tutor aceptó la solicitud, Vista del tutor – lugar confirmado |
| **6. Perfil** | Datos personales, WhatsApp, asignaturas que domina, tarifa, cambio de rol, cerrar sesión | Perfil (modo tutor y estudiante) |
| **7. Calificaciones (opcional)** | Migración `reviews`, calificar sesión, promedio en tarjetas del tutor | Calificación, Ventana agradecimiento |
| **8. Cierre** | Revisión de accesibilidad y responsive, página sin conexión, README final, despliegue en Vercel | — |

Correos: se envían por SMTP (Brevo, Resend o Gmail con contraseña de aplicación). Sin SMTP configurado, en desarrollo se imprimen en la consola. El servidor de correo por defecto de Supabase solo envía a los miembros del proyecto, así que para registros reales hay que configurar el mismo SMTP en Supabase Auth.

## 6. Cómo se probará cada pantalla

- **Computador:** `npm run dev` → `http://localhost:3000`, y en Chrome DevTools el modo dispositivo (iPhone / Pixel / iPad).
- **Celular (misma red Wi-Fi):** `npm run dev:lan` → abrir `http://<IP-del-PC>:3000` (la IP se imprime al arrancar). Windows pedirá permitir Node en el firewall.
- **Instalar como app:** requiere HTTPS, así que se prueba en el despliegue de vista previa de Vercel (Fase 0 en adelante).

## 7. Fuera del MVP

Pagos reales, notificaciones push, chat propio, disponibilidad del tutor, verificación de tutores, panel de ingresos.

## 8. Estado (25 de noviembre de 2026)

Por la presentación, las fases 3 a 6 se hicieron de corrido.

| Fase | Estado |
|---|---|
| 0. Base | Hecha |
| 1. Datos | Hecha (migraciones aplicadas, seed, verificación de RLS) |
| 2. Acceso | Hecha. Falta SMTP propio para que los registros reales reciban el correo |
| 3. Estudiante | Hecha |
| 4. Tutor y alertas | Hecha (alertas en la app y en tiempo real; correos listos, se envían cuando haya SMTP) |
| 5. Sesión | Hecha (elegir tutor, lugar, WhatsApp, costo dividido, recordatorio, finalizar/cancelar, invitar más) |
| 6. Perfil | Hecha (sin disponibilidad, fuera del MVP) |
| 7. Calificaciones | No iniciada (opcional) |
| 8. Cierre | README con guion de demo y pasos de Vercel. Falta desplegar y configurar SMTP |
