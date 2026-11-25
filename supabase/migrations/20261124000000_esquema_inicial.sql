-- =====================================================================
-- UniTutor · Esquema inicial del MVP
-- Supabase (Postgres 15+). Se aplica con `npx supabase db push` o
-- pegándolo completo en el SQL Editor del proyecto.
--
-- Reglas de diseño:
--  * RLS activado en todas las tablas.
--  * Escrituras simples (perfil, asignaturas del tutor, crear solicitud)
--    van directo a las tablas, protegidas por políticas.
--  * Cambios de estado que tocan varias filas (ofertar, elegir tutor,
--    invitar, cancelar, finalizar...) van por funciones RPC
--    SECURITY DEFINER que validan permisos y estado en una transacción.
--  * El teléfono no se expone en lecturas normales: solo se entrega a
--    los integrantes de una sesión confirmada (get_session_contacts).
-- =====================================================================

create extension if not exists unaccent with schema extensions;

-- ---------------------------------------------------------------------
-- 1. Tipos
-- ---------------------------------------------------------------------
create type public.user_role          as enum ('estudiante', 'tutor', 'ambos');
create type public.request_status     as enum ('abierta', 'asignada', 'cancelada');
create type public.offer_status       as enum ('pendiente', 'aceptada', 'no_elegida', 'retirada');
create type public.session_status     as enum ('confirmada', 'completada', 'cancelada');
create type public.participant_status as enum ('pendiente', 'aceptado', 'rechazado');
create type public.notification_type  as enum (
  'nueva_solicitud',        -- a tutores compatibles (la "alerta")
  'nueva_oferta',           -- al estudiante: un tutor aceptó y fijó tarifa
  'oferta_aceptada',        -- al tutor elegido
  'oferta_no_elegida',      -- a los demás tutores que ofertaron
  'invitacion',             -- a un amigo invitado
  'invitacion_respondida',  -- al organizador
  'sesion_confirmada',      -- a los invitados cuando hay tutor
  'lugar_actualizado',      -- cambio del lugar de encuentro
  'solicitud_cancelada',
  'sesion_cancelada'
);

-- ---------------------------------------------------------------------
-- 2. Utilidades
-- ---------------------------------------------------------------------

-- Minúsculas, sin tildes, sin espacios repetidos.
create or replace function public.normalize_text(p text)
returns text
language sql immutable parallel safe
set search_path = ''
as $$
  select lower(regexp_replace(
           btrim(extensions.unaccent('extensions.unaccent'::regdictionary, coalesce(p, ''))),
           '\s+', ' ', 'g'))
$$;

-- "Posible coincidencia": iguales, o una contiene a la otra
-- (p. ej. "bases de datos" ~ "bases de datos i").
create or replace function public.subjects_match(a text, b text)
returns boolean
language sql immutable parallel safe
set search_path = ''
as $$
  select a = b
      or (char_length(a) >= 4 and char_length(b) >= 4
          and (strpos(a, b) > 0 or strpos(b, a) > 0))
$$;

create or replace function public.format_cop(p_value integer)
returns text
language sql immutable
set search_path = ''
as $$
  select '$' || replace(to_char(p_value, 'FM999,999,999'), ',', '.')
$$;

create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end
$$;

-- ---------------------------------------------------------------------
-- 3. Tablas
-- ---------------------------------------------------------------------

-- Dominios de correo aceptados para registrarse.
create table public.allowed_email_domains (
  domain text primary key check (domain = lower(domain))
);
insert into public.allowed_email_domains (domain) values ('correo.unicordoba.edu.co');

create or replace function public.is_institutional_email(p_email text)
returns boolean
language sql stable security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.allowed_email_domains d
     where d.domain = lower(split_part(btrim(p_email), '@', 2))
  )
$$;

-- Carreras: lista fija de 13 valores.
create table public.careers (
  id   smallint primary key,
  name text not null unique
);
insert into public.careers (id, name) values
  (1,  'Ingeniería de Sistemas'),
  (2,  'Geografía'),
  (3,  'Química'),
  (4,  'Matemáticas'),
  (5,  'Física'),
  (6,  'Bacteriología'),
  (7,  'Ingeniería Mecánica'),
  (8,  'Informática'),
  (9,  'Ingeniería Industrial'),
  (10, 'Estadística'),
  (11, 'Administración y Finanzas Internacionales'),
  (12, 'Enfermería'),
  (13, 'Ingeniería Agronómica');

create table public.profiles (
  id          uuid primary key references auth.users (id) on delete cascade,
  email       text not null unique,
  full_name   text not null check (char_length(full_name) between 3 and 80 and full_name = btrim(full_name)),
  career_id   smallint not null references public.careers (id),
  semester    smallint not null check (semester between 1 and 12),
  role        public.user_role not null default 'estudiante',
  phone       text check (phone ~ '^\+[1-9][0-9]{7,14}$'),            -- E.164, p. ej. +573104829104
  hourly_rate integer check (hourly_rate between 5000 and 200000),      -- tarifa sugerida del tutor (COP)
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

-- Asignaturas que el tutor declara (texto libre, opcional).
create table public.tutor_subjects (
  id              bigint generated always as identity primary key,
  tutor_id        uuid not null references public.profiles (id) on delete cascade,
  name            text not null check (char_length(name) between 3 and 80 and name = btrim(name)),
  name_normalized text generated always as (public.normalize_text(name)) stored,
  created_at      timestamptz not null default now(),
  unique (tutor_id, name_normalized)
);

create table public.requests (
  id                 uuid primary key default gen_random_uuid(),
  student_id         uuid not null references public.profiles (id) on delete cascade,
  career_id          smallint not null references public.careers (id),
  subject_text       text not null check (char_length(subject_text) between 3 and 80 and subject_text = btrim(subject_text)),
  subject_normalized text generated always as (public.normalize_text(subject_text)) stored,
  topic              text not null check (char_length(topic) between 3 and 120 and topic = btrim(topic)),
  description        text check (char_length(description) <= 200),
  scheduled_at       timestamptz not null,
  duration_minutes   smallint not null check (duration_minutes in (60, 90, 120)),
  requester_semester smallint not null,               -- copia del semestre al crear (lo fija el trigger)
  participant_count  smallint not null default 1,     -- organizador + invitados no rechazados (lo mantiene un trigger)
  status             public.request_status not null default 'abierta',
  created_at         timestamptz not null default now(),
  updated_at         timestamptz not null default now()
);

-- Un tutor acepta una solicitud fijando su tarifa por hora.
create table public.offers (
  id          uuid primary key default gen_random_uuid(),
  request_id  uuid not null references public.requests (id) on delete cascade,
  tutor_id    uuid not null references public.profiles (id) on delete cascade,
  hourly_rate integer not null check (hourly_rate between 5000 and 200000),
  message     text check (char_length(message) <= 200),
  status      public.offer_status not null default 'pendiente',
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now(),
  unique (request_id, tutor_id)
);

-- Sesión confirmada: 1 a 1 con la solicitud, nace cuando el estudiante
-- elige una oferta.
create table public.sessions (
  id               uuid primary key default gen_random_uuid(),
  request_id       uuid not null unique references public.requests (id) on delete cascade,
  offer_id         uuid not null unique references public.offers (id),
  tutor_id         uuid not null references public.profiles (id),
  student_id       uuid not null references public.profiles (id),   -- organizador
  hourly_rate      integer not null,
  duration_minutes smallint not null,
  total_cost       integer generated always as (hourly_rate * duration_minutes / 60) stored,
  scheduled_at     timestamptz not null,
  location         text check (char_length(location) between 3 and 120),
  status           public.session_status not null default 'confirmada',
  completed_at     timestamptz,
  cancelled_at     timestamptz,
  cancelled_by     uuid references public.profiles (id),
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now()
);

-- Participantes: cuelgan de la solicitud para que los amigos puedan
-- invitarse desde que se crea (y el tutor vea el tamaño del grupo).
-- Al confirmarse, son los participantes de la sesión (sessions.request_id).
create table public.session_participants (
  id           uuid primary key default gen_random_uuid(),
  request_id   uuid not null references public.requests (id) on delete cascade,
  user_id      uuid references public.profiles (id) on delete cascade,  -- null si aún no tiene cuenta
  email        text not null check (email = lower(btrim(email))),
  is_organizer boolean not null default false,
  status       public.participant_status not null default 'pendiente',
  invited_by   uuid references public.profiles (id) on delete set null,
  responded_at timestamptz,
  created_at   timestamptz not null default now(),
  unique (request_id, email)
);

-- Alertas y avisos dentro de la app (campana). Las alertas a tutores
-- (type = 'nueva_solicitud') también definen qué solicitudes puede ver
-- cada tutor.
create table public.notifications (
  id             bigint generated always as identity primary key,
  user_id        uuid not null references public.profiles (id) on delete cascade,
  type           public.notification_type not null,
  request_id     uuid references public.requests (id) on delete cascade,
  session_id     uuid references public.sessions (id) on delete cascade,
  possible_match boolean not null default false,
  title          text not null,
  body           text,
  read_at        timestamptz,
  email_sent_at  timestamptz,
  created_at     timestamptz not null default now()
);

-- ---------------------------------------------------------------------
-- 4. Índices
-- ---------------------------------------------------------------------
create index profiles_tutor_match_idx on public.profiles (career_id, semester) where role in ('tutor', 'ambos');
create index tutor_subjects_tutor_idx on public.tutor_subjects (tutor_id);
create index requests_student_idx     on public.requests (student_id, created_at desc);
create index requests_career_idx      on public.requests (career_id, status);
create index offers_request_idx       on public.offers (request_id);
create index offers_tutor_idx         on public.offers (tutor_id, created_at desc);
create index sessions_tutor_idx       on public.sessions (tutor_id, scheduled_at);
create index sessions_student_idx     on public.sessions (student_id, scheduled_at);
create index participants_request_idx on public.session_participants (request_id);
create index participants_user_idx    on public.session_participants (user_id);
create index participants_email_idx   on public.session_participants (email) where user_id is null;
create index notifications_user_idx   on public.notifications (user_id, created_at desc);
create index notifications_request_idx on public.notifications (request_id, user_id);
create unique index notifications_one_alert_idx
  on public.notifications (user_id, request_id) where type = 'nueva_solicitud';

-- ---------------------------------------------------------------------
-- 5. Funciones de apoyo para RLS (SECURITY DEFINER evita recursión)
-- ---------------------------------------------------------------------

-- Organizador o invitado (no rechazado) de la solicitud.
create or replace function public.is_request_student_side(p_request_id uuid)
returns boolean
language sql stable security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.session_participants sp
     where sp.request_id = p_request_id
       and sp.user_id = auth.uid()
       and sp.status <> 'rechazado'
  )
$$;

-- Lado estudiante o tutor asignado.
create or replace function public.is_request_member(p_request_id uuid)
returns boolean
language sql stable security definer
set search_path = ''
as $$
  select public.is_request_student_side(p_request_id)
      or exists (select 1 from public.sessions s
                  where s.request_id = p_request_id and s.tutor_id = auth.uid())
$$;

-- El usuario recibió la alerta de esta solicitud (tutor compatible).
create or replace function public.was_alerted(p_request_id uuid)
returns boolean
language sql stable security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.notifications n
     where n.request_id = p_request_id
       and n.user_id = auth.uid()
       and n.type = 'nueva_solicitud'
  )
$$;

-- ---------------------------------------------------------------------
-- 6. Triggers
-- ---------------------------------------------------------------------
create trigger profiles_updated_at before update on public.profiles
  for each row execute function public.set_updated_at();
create trigger requests_updated_at before update on public.requests
  for each row execute function public.set_updated_at();
create trigger offers_updated_at before update on public.offers
  for each row execute function public.set_updated_at();
create trigger sessions_updated_at before update on public.sessions
  for each row execute function public.set_updated_at();

-- 6.1 Alta de usuario: valida dominio, crea el perfil con los datos del
--     registro y vincula invitaciones hechas antes de tener cuenta.
create or replace function public.handle_new_user()
returns trigger
language plpgsql security definer
set search_path = ''
as $$
declare
  meta jsonb := coalesce(new.raw_user_meta_data, '{}'::jsonb);
begin
  if not public.is_institutional_email(new.email) then
    raise exception 'Debes registrarte con tu correo institucional';
  end if;

  insert into public.profiles (id, email, full_name, career_id, semester, role)
  values (
    new.id,
    lower(new.email),
    btrim(meta ->> 'full_name'),
    (meta ->> 'career_id')::smallint,
    (meta ->> 'semester')::smallint,
    coalesce((meta ->> 'role')::public.user_role, 'estudiante')
  );

  update public.session_participants
     set user_id = new.id
   where user_id is null and email = lower(new.email);

  insert into public.notifications (user_id, type, request_id, title, body)
  select new.id, 'invitacion', r.id,
         'Te invitaron a una tutoría',
         r.subject_text || ' · ' || r.topic
    from public.session_participants sp
    join public.requests r on r.id = sp.request_id
   where sp.user_id = new.id and sp.status = 'pendiente' and r.status <> 'cancelada';

  return new;
end
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- 6.2 Antes de crear una solicitud: fija semestre y estado, valida
--     rol, fecha y límite de solicitudes abiertas (evita spam de correos).
create or replace function public.requests_before_insert()
returns trigger
language plpgsql security definer
set search_path = ''
as $$
declare
  v_profile public.profiles;
begin
  select * into v_profile from public.profiles where id = new.student_id;
  if not found then
    raise exception 'Perfil no encontrado';
  end if;
  if v_profile.role = 'tutor' then
    raise exception 'Tu rol es solo tutor. Cambia tu rol a "ambos" para pedir tutorías';
  end if;
  if new.scheduled_at <= now() then
    raise exception 'La fecha de la tutoría debe ser futura';
  end if;
  if new.scheduled_at > now() + interval '60 days' then
    raise exception 'La fecha no puede estar a más de 60 días';
  end if;
  if (select count(*) from public.requests r
       where r.student_id = new.student_id
         and r.status = 'abierta'
         and r.scheduled_at > now()) >= 5 then
    raise exception 'Tienes 5 solicitudes abiertas. Cancela o espera alguna antes de crear otra';
  end if;

  new.requester_semester := v_profile.semester;
  new.status             := 'abierta';
  new.participant_count  := 1;
  new.description        := nullif(btrim(new.description), '');
  return new;
end
$$;

create trigger requests_before_insert
  before insert on public.requests
  for each row execute function public.requests_before_insert();

-- 6.3 Después de crear una solicitud: agrega al organizador y genera la
--     alerta para cada tutor de esa carrera con semestre mayor.
--     No filtra por asignatura; solo marca "posible coincidencia".
create or replace function public.requests_after_insert()
returns trigger
language plpgsql security definer
set search_path = ''
as $$
begin
  insert into public.session_participants (request_id, user_id, email, is_organizer, status, responded_at)
  select new.id, p.id, p.email, true, 'aceptado', now()
    from public.profiles p where p.id = new.student_id;

  insert into public.notifications (user_id, type, request_id, possible_match, title, body)
  select p.id, 'nueva_solicitud', new.id,
         exists (select 1 from public.tutor_subjects ts
                  where ts.tutor_id = p.id
                    and public.subjects_match(ts.name_normalized, new.subject_normalized)),
         'Nueva solicitud: ' || new.subject_text,
         new.topic
    from public.profiles p
    join auth.users u on u.id = p.id and u.email_confirmed_at is not null
   where p.career_id = new.career_id
     and p.semester  > new.requester_semester
     and p.role in ('tutor', 'ambos')
     and p.id <> new.student_id;

  return new;
end
$$;

create trigger requests_after_insert
  after insert on public.requests
  for each row execute function public.requests_after_insert();

-- 6.4 Mantiene requests.participant_count.
create or replace function public.sync_participant_count()
returns trigger
language plpgsql security definer
set search_path = ''
as $$
declare
  v_request uuid;
begin
  if tg_op = 'DELETE' then
    v_request := old.request_id;
  else
    v_request := new.request_id;
  end if;

  update public.requests r
     set participant_count = (select count(*) from public.session_participants sp
                               where sp.request_id = v_request and sp.status <> 'rechazado')
   where r.id = v_request;
  return null;
end
$$;

create trigger session_participants_count
  after insert or delete or update of status on public.session_participants
  for each row execute function public.sync_participant_count();

-- ---------------------------------------------------------------------
-- 7. Funciones RPC (acciones de la app)
-- ---------------------------------------------------------------------

-- Perfil propio completo (incluye correo y teléfono).
create or replace function public.get_my_profile()
returns public.profiles
language sql stable security definer
set search_path = ''
as $$
  select * from public.profiles where id = auth.uid()
$$;

-- 7.1 El tutor acepta la solicitud fijando su tarifa por hora.
--     Si ya había ofertado y la retiró, la reactiva con la nueva tarifa.
create or replace function public.make_offer(p_request_id uuid, p_hourly_rate integer, p_message text default null)
returns uuid
language plpgsql security definer
set search_path = ''
as $$
declare
  v_req   public.requests;
  v_tutor public.profiles;
  v_id    uuid;
begin
  if not public.was_alerted(p_request_id) then
    raise exception 'Esta solicitud no está disponible para ti';
  end if;

  select * into v_req from public.requests where id = p_request_id for update;
  if v_req.status <> 'abierta' or v_req.scheduled_at <= now() then
    raise exception 'La solicitud ya no está disponible';
  end if;

  select * into v_tutor from public.profiles where id = auth.uid();
  if v_tutor.role not in ('tutor', 'ambos') then
    raise exception 'Necesitas rol de tutor para aceptar solicitudes';
  end if;

  insert into public.offers (request_id, tutor_id, hourly_rate, message)
  values (p_request_id, auth.uid(), p_hourly_rate, nullif(btrim(p_message), ''))
  on conflict (request_id, tutor_id) do update
     set hourly_rate = excluded.hourly_rate,
         message     = excluded.message,
         status      = 'pendiente'
   where public.offers.status in ('pendiente', 'retirada')
  returning id into v_id;

  if v_id is null then
    raise exception 'Ya no puedes modificar esta oferta';
  end if;

  insert into public.notifications (user_id, type, request_id, title, body)
  values (v_req.student_id, 'nueva_oferta', p_request_id,
          v_tutor.full_name || ' aceptó tu solicitud',
          v_req.subject_text || ' · ' || public.format_cop(p_hourly_rate) || '/h');

  update public.profiles set hourly_rate = p_hourly_rate
   where id = auth.uid() and hourly_rate is null;

  return v_id;
end
$$;

create or replace function public.withdraw_offer(p_offer_id uuid)
returns void
language plpgsql security definer
set search_path = ''
as $$
begin
  update public.offers set status = 'retirada'
   where id = p_offer_id and tutor_id = auth.uid() and status = 'pendiente';
  if not found then
    raise exception 'No se pudo retirar la oferta';
  end if;
end
$$;

-- 7.2 El estudiante elige una oferta: se crea la sesión confirmada.
create or replace function public.accept_offer(p_offer_id uuid)
returns uuid
language plpgsql security definer
set search_path = ''
as $$
declare
  v_offer   public.offers;
  v_req     public.requests;
  v_session uuid;
begin
  select * into v_offer from public.offers where id = p_offer_id;
  if not found then
    raise exception 'Oferta no encontrada';
  end if;

  select * into v_req from public.requests where id = v_offer.request_id for update;
  if v_req.student_id <> auth.uid() then
    raise exception 'Solo quien creó la solicitud puede elegir tutor';
  end if;
  if v_req.status <> 'abierta' then
    raise exception 'La solicitud ya no está abierta';
  end if;
  if v_offer.status <> 'pendiente' then
    raise exception 'La oferta ya no está vigente';
  end if;

  update public.offers set status = 'aceptada' where id = p_offer_id;
  update public.offers set status = 'no_elegida'
   where request_id = v_req.id and id <> p_offer_id and status = 'pendiente';
  update public.requests set status = 'asignada' where id = v_req.id;

  insert into public.sessions (request_id, offer_id, tutor_id, student_id, hourly_rate, duration_minutes, scheduled_at)
  values (v_req.id, p_offer_id, v_offer.tutor_id, v_req.student_id, v_offer.hourly_rate, v_req.duration_minutes, v_req.scheduled_at)
  returning id into v_session;

  insert into public.notifications (user_id, type, request_id, session_id, title, body)
  values (v_offer.tutor_id, 'oferta_aceptada', v_req.id, v_session,
          'Te eligieron como tutor', v_req.subject_text || ' · ' || v_req.topic);

  insert into public.notifications (user_id, type, request_id, title, body)
  select o.tutor_id, 'oferta_no_elegida', v_req.id,
         'La solicitud ya tiene tutor', v_req.subject_text || ' · ' || v_req.topic
    from public.offers o
   where o.request_id = v_req.id and o.status = 'no_elegida';

  insert into public.notifications (user_id, type, request_id, session_id, title, body)
  select sp.user_id, 'sesion_confirmada', v_req.id, v_session,
         'Tutoría confirmada', v_req.subject_text || ' · ' || v_req.topic
    from public.session_participants sp
   where sp.request_id = v_req.id and not sp.is_organizer
     and sp.user_id is not null and sp.status <> 'rechazado';

  return v_session;
end
$$;

-- 7.3 El organizador invita a un amigo por correo institucional.
--     Devuelve si el invitado ya tiene cuenta (si no, la app le envía
--     un correo de invitación y se vincula al registrarse).
create or replace function public.invite_participant(p_request_id uuid, p_email text)
returns table (participant_id uuid, is_registered boolean)
language plpgsql security definer
set search_path = ''
as $$
declare
  v_req   public.requests;
  v_email text := lower(btrim(p_email));
  v_user  uuid;
  v_id    uuid;
begin
  select * into v_req from public.requests where id = p_request_id for update;
  if not found or v_req.student_id <> auth.uid() then
    raise exception 'Solo el organizador puede invitar';
  end if;
  if v_req.status = 'cancelada' or v_req.scheduled_at <= now() then
    raise exception 'Esta tutoría ya no admite invitados';
  end if;
  if exists (select 1 from public.sessions s where s.request_id = p_request_id and s.status <> 'confirmada') then
    raise exception 'Esta tutoría ya no admite invitados';
  end if;
  if not public.is_institutional_email(v_email) then
    raise exception 'Invita usando un correo institucional';
  end if;
  if v_req.participant_count >= 6 then
    raise exception 'Máximo 6 personas por tutoría';
  end if;

  select id into v_user from public.profiles where email = v_email;
  if v_user = auth.uid() then
    raise exception 'No puedes invitarte a ti mismo';
  end if;
  if exists (select 1 from public.sessions s where s.request_id = p_request_id and s.tutor_id = v_user) then
    raise exception 'Esa persona es el tutor de la sesión';
  end if;

  insert into public.session_participants (request_id, user_id, email, invited_by)
  values (p_request_id, v_user, v_email, auth.uid())
  on conflict (request_id, email) do update
     set status = 'pendiente', responded_at = null
   where public.session_participants.status = 'rechazado'
  returning id into v_id;

  if v_id is null then
    raise exception 'Esa persona ya está en la lista';
  end if;

  if v_user is not null then
    insert into public.notifications (user_id, type, request_id, title, body)
    values (v_user, 'invitacion', p_request_id,
            'Te invitaron a una tutoría',
            v_req.subject_text || ' · ' || v_req.topic);
  end if;

  return query select v_id, v_user is not null;
end
$$;

create or replace function public.respond_invitation(p_participant_id uuid, p_accept boolean)
returns void
language plpgsql security definer
set search_path = ''
as $$
declare
  v_part public.session_participants;
  v_req  public.requests;
  v_name text;
begin
  update public.session_participants
     set status = case when p_accept then 'aceptado'::public.participant_status
                       else 'rechazado'::public.participant_status end,
         responded_at = now()
   where id = p_participant_id
     and user_id = auth.uid()
     and status = 'pendiente'
     and not is_organizer
  returning * into v_part;

  if not found then
    raise exception 'La invitación ya no está pendiente';
  end if;

  select * into v_req from public.requests where id = v_part.request_id;
  select full_name into v_name from public.profiles where id = auth.uid();

  insert into public.notifications (user_id, type, request_id, title, body)
  values (v_req.student_id, 'invitacion_respondida', v_req.id,
          v_name || case when p_accept then ' se unió a tu tutoría' else ' no podrá asistir' end,
          v_req.subject_text || ' · ' || v_req.topic);
end
$$;

-- El organizador quita a un invitado.
create or replace function public.remove_participant(p_participant_id uuid)
returns void
language plpgsql security definer
set search_path = ''
as $$
begin
  delete from public.session_participants sp
   using public.requests r
   where sp.id = p_participant_id
     and r.id = sp.request_id
     and r.student_id = auth.uid()
     and not sp.is_organizer;
  if not found then
    raise exception 'No se pudo quitar al participante';
  end if;
end
$$;

-- 7.4 Lugar de encuentro (tutor u organizador).
create or replace function public.set_session_location(p_session_id uuid, p_location text)
returns void
language plpgsql security definer
set search_path = ''
as $$
declare
  v_s public.sessions;
begin
  update public.sessions
     set location = btrim(p_location)
   where id = p_session_id
     and status = 'confirmada'
     and auth.uid() in (tutor_id, student_id)
  returning * into v_s;

  if not found then
    raise exception 'No puedes cambiar el lugar de esta sesión';
  end if;

  insert into public.notifications (user_id, type, request_id, session_id, title, body)
  select m.user_id, 'lugar_actualizado', v_s.request_id, v_s.id,
         'Lugar de encuentro actualizado', btrim(p_location)
    from (
      select v_s.tutor_id as user_id
      union
      select sp.user_id from public.session_participants sp
       where sp.request_id = v_s.request_id and sp.user_id is not null and sp.status = 'aceptado'
    ) m
   where m.user_id <> auth.uid();
end
$$;

-- 7.5 Cancelaciones y cierre.
create or replace function public.cancel_request(p_request_id uuid)
returns void
language plpgsql security definer
set search_path = ''
as $$
declare
  v_req public.requests;
begin
  update public.requests set status = 'cancelada'
   where id = p_request_id and student_id = auth.uid() and status = 'abierta'
  returning * into v_req;
  if not found then
    raise exception 'Solo puedes cancelar solicitudes abiertas que creaste';
  end if;

  insert into public.notifications (user_id, type, request_id, title, body)
  select o.tutor_id, 'solicitud_cancelada', v_req.id, 'Solicitud cancelada', v_req.subject_text || ' · ' || v_req.topic
    from public.offers o where o.request_id = v_req.id and o.status = 'pendiente'
  union all
  select sp.user_id, 'solicitud_cancelada', v_req.id, 'Solicitud cancelada', v_req.subject_text || ' · ' || v_req.topic
    from public.session_participants sp
   where sp.request_id = v_req.id and not sp.is_organizer
     and sp.user_id is not null and sp.status <> 'rechazado';

  update public.offers set status = 'no_elegida'
   where request_id = v_req.id and status = 'pendiente';
end
$$;

create or replace function public.cancel_session(p_session_id uuid)
returns void
language plpgsql security definer
set search_path = ''
as $$
declare
  v_s   public.sessions;
  v_req public.requests;
begin
  update public.sessions
     set status = 'cancelada', cancelled_at = now(), cancelled_by = auth.uid()
   where id = p_session_id
     and status = 'confirmada'
     and auth.uid() in (tutor_id, student_id)
  returning * into v_s;
  if not found then
    raise exception 'No puedes cancelar esta sesión';
  end if;

  update public.requests set status = 'cancelada' where id = v_s.request_id
  returning * into v_req;

  insert into public.notifications (user_id, type, request_id, session_id, title, body)
  select m.user_id, 'sesion_cancelada', v_req.id, v_s.id,
         'Tutoría cancelada', v_req.subject_text || ' · ' || v_req.topic
    from (
      select v_s.tutor_id as user_id
      union
      select sp.user_id from public.session_participants sp
       where sp.request_id = v_s.request_id and sp.user_id is not null and sp.status <> 'rechazado'
    ) m
   where m.user_id <> auth.uid();
end
$$;

create or replace function public.complete_session(p_session_id uuid)
returns void
language plpgsql security definer
set search_path = ''
as $$
begin
  update public.sessions
     set status = 'completada', completed_at = now()
   where id = p_session_id
     and status = 'confirmada'
     and scheduled_at <= now()
     and auth.uid() in (tutor_id, student_id);
  if not found then
    raise exception 'La sesión solo se puede finalizar después de la hora acordada';
  end if;
end
$$;

-- 7.6 Teléfonos para el botón de WhatsApp: solo entre integrantes de
--     una sesión confirmada.
create or replace function public.get_session_contacts(p_session_id uuid)
returns table (user_id uuid, full_name text, phone text, is_tutor boolean)
language sql stable security definer
set search_path = ''
as $$
  with s as (
    select * from public.sessions
     where id = p_session_id and status = 'confirmada'
       and (tutor_id = auth.uid()
            or exists (select 1 from public.session_participants sp
                        where sp.request_id = sessions.request_id
                          and sp.user_id = auth.uid() and sp.status = 'aceptado'))
  ),
  members as (
    select s.tutor_id as uid, true as is_tutor from s
    union
    select sp.user_id, false from s
      join public.session_participants sp on sp.request_id = s.request_id
     where sp.user_id is not null and sp.status = 'aceptado'
  )
  select p.id, p.full_name, p.phone, m.is_tutor
    from members m
    join public.profiles p on p.id = m.uid
   where p.id <> auth.uid() and p.phone is not null
$$;

-- 7.7 Datos agregados públicos (sin exponer filas ajenas).
create or replace function public.get_tutor_stats(p_tutor_ids uuid[])
returns table (tutor_id uuid, completed_sessions bigint)
language sql stable security definer
set search_path = ''
as $$
  select t.id, count(s.id)
    from unnest(p_tutor_ids) as t(id)
    left join public.sessions s on s.tutor_id = t.id and s.status = 'completada'
   group by t.id
$$;

create or replace function public.popular_subjects(p_career_id smallint, p_limit integer default 6)
returns table (subject text, total bigint)
language sql stable security definer
set search_path = ''
as $$
  select min(r.subject_text), count(*)
    from public.requests r
   where r.career_id = p_career_id
     and r.created_at > now() - interval '90 days'
   group by r.subject_normalized
   order by count(*) desc, min(r.subject_text)
   limit least(greatest(p_limit, 1), 20)
$$;

-- ---------------------------------------------------------------------
-- 8. Row Level Security
-- ---------------------------------------------------------------------
alter table public.allowed_email_domains enable row level security;
alter table public.careers              enable row level security;
alter table public.profiles             enable row level security;
alter table public.tutor_subjects       enable row level security;
alter table public.requests             enable row level security;
alter table public.offers               enable row level security;
alter table public.sessions             enable row level security;
alter table public.session_participants enable row level security;
alter table public.notifications        enable row level security;

-- allowed_email_domains: sin políticas (solo la leen funciones internas).

-- careers: lectura pública (el registro la necesita antes de iniciar sesión).
create policy "careers: lectura pública" on public.careers
  for select to anon, authenticated using (true);

-- profiles: cualquier usuario autenticado ve datos básicos (sin correo
-- ni teléfono, ver privilegios por columna abajo); cada quien edita el suyo.
create policy "profiles: lectura autenticados" on public.profiles
  for select to authenticated using (true);
create policy "profiles: editar el propio" on public.profiles
  for update to authenticated
  using (id = (select auth.uid()))
  with check (id = (select auth.uid()));

-- tutor_subjects
create policy "tutor_subjects: lectura autenticados" on public.tutor_subjects
  for select to authenticated using (true);
create policy "tutor_subjects: el tutor agrega las suyas" on public.tutor_subjects
  for insert to authenticated
  with check (
    tutor_id = (select auth.uid())
    and exists (select 1 from public.profiles p
                 where p.id = (select auth.uid()) and p.role in ('tutor', 'ambos'))
  );
create policy "tutor_subjects: el tutor borra las suyas" on public.tutor_subjects
  for delete to authenticated using (tutor_id = (select auth.uid()));

-- requests
create policy "requests: ver si soy dueño, invitado, tutor asignado o alertado" on public.requests
  for select to authenticated
  using (
    student_id = (select auth.uid())
    or public.is_request_member(id)
    or public.was_alerted(id)
  );
create policy "requests: crear las propias" on public.requests
  for insert to authenticated
  with check (student_id = (select auth.uid()));

-- offers: el tutor ve las suyas; el lado estudiante ve las de su solicitud.
create policy "offers: ver" on public.offers
  for select to authenticated
  using (tutor_id = (select auth.uid()) or public.is_request_student_side(request_id));

-- sessions
create policy "sessions: ver integrantes" on public.sessions
  for select to authenticated
  using (
    tutor_id = (select auth.uid())
    or student_id = (select auth.uid())
    or public.is_request_student_side(request_id)
  );

-- session_participants
create policy "participants: ver mi invitación y mi grupo" on public.session_participants
  for select to authenticated
  using (user_id = (select auth.uid()) or public.is_request_member(request_id));

-- notifications
create policy "notifications: ver las propias" on public.notifications
  for select to authenticated using (user_id = (select auth.uid()));
create policy "notifications: marcar leídas las propias" on public.notifications
  for update to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

-- ---------------------------------------------------------------------
-- 9. Privilegios (defensa adicional a RLS)
-- ---------------------------------------------------------------------
revoke all on public.allowed_email_domains, public.careers, public.profiles,
              public.tutor_subjects, public.requests, public.offers,
              public.sessions, public.session_participants, public.notifications
  from anon, authenticated;

grant select on public.careers to anon, authenticated;

-- Correo y teléfono quedan fuera: se leen con get_my_profile() y
-- get_session_contacts(). Ojo: en el cliente no usar select('*') sobre profiles.
grant select (id, full_name, career_id, semester, role, hourly_rate, created_at)
  on public.profiles to authenticated;
grant update (full_name, career_id, semester, role, phone, hourly_rate)
  on public.profiles to authenticated;

grant select, insert, delete on public.tutor_subjects to authenticated;
grant select, insert on public.requests to authenticated;
grant select on public.offers, public.sessions, public.session_participants to authenticated;
grant select on public.notifications to authenticated;
grant update (read_at) on public.notifications to authenticated;

-- RPC: solo usuarios autenticados.
revoke execute on function
  public.get_my_profile(),
  public.make_offer(uuid, integer, text),
  public.withdraw_offer(uuid),
  public.accept_offer(uuid),
  public.invite_participant(uuid, text),
  public.respond_invitation(uuid, boolean),
  public.remove_participant(uuid),
  public.set_session_location(uuid, text),
  public.cancel_request(uuid),
  public.cancel_session(uuid),
  public.complete_session(uuid),
  public.get_session_contacts(uuid),
  public.get_tutor_stats(uuid[]),
  public.popular_subjects(smallint, integer),
  public.is_institutional_email(text)
  from public, anon;

grant execute on function
  public.get_my_profile(),
  public.make_offer(uuid, integer, text),
  public.withdraw_offer(uuid),
  public.accept_offer(uuid),
  public.invite_participant(uuid, text),
  public.respond_invitation(uuid, boolean),
  public.remove_participant(uuid),
  public.set_session_location(uuid, text),
  public.cancel_request(uuid),
  public.cancel_session(uuid),
  public.complete_session(uuid),
  public.get_session_contacts(uuid),
  public.get_tutor_stats(uuid[]),
  public.popular_subjects(smallint, integer),
  public.is_institutional_email(text)
  to authenticated;

-- ---------------------------------------------------------------------
-- 10. Realtime (campana de alertas, ofertas y cambios de la sesión)
-- ---------------------------------------------------------------------
alter publication supabase_realtime add table
  public.notifications,
  public.requests,
  public.offers,
  public.sessions,
  public.session_participants;
