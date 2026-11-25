-- cancel_request fallaba: en el UNION ALL el texto 'solicitud_cancelada'
-- quedaba como text y no se convertía al enum notification_type.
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
  select m.user_id, 'solicitud_cancelada'::public.notification_type, v_req.id,
         'Solicitud cancelada', v_req.subject_text || ' · ' || v_req.topic
    from (
      select o.tutor_id as user_id
        from public.offers o
       where o.request_id = v_req.id and o.status = 'pendiente'
      union
      select sp.user_id
        from public.session_participants sp
       where sp.request_id = v_req.id and not sp.is_organizer
         and sp.user_id is not null and sp.status <> 'rechazado'
    ) m;

  update public.offers set status = 'no_elegida'
   where request_id = v_req.id and status = 'pendiente';
end
$$;
