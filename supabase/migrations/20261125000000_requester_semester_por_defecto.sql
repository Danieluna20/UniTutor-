-- requests.requester_semester lo fija siempre el trigger requests_before_insert
-- con el semestre del perfil. El valor por defecto solo sirve para que el
-- cliente no tenga que enviarlo (y para que los tipos generados lo marquen
-- como opcional al insertar).
alter table public.requests alter column requester_semester set default 0;

comment on column public.requests.requester_semester is
  'Semestre del solicitante al crear la solicitud. Lo fija el trigger requests_before_insert; el valor enviado se ignora.';
