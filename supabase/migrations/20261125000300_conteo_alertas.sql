-- Cuántos tutores recibieron la alerta de una solicitud ("3 tutores
-- notificados"). Solo lo ven el organizador y los invitados; no revela
-- quiénes son los tutores.
create or replace function public.request_alert_count(p_request_id uuid)
returns integer
language sql stable security definer
set search_path = ''
as $$
  select case
    when public.is_request_student_side(p_request_id) then (
      select count(*)::int from public.notifications n
       where n.request_id = p_request_id and n.type = 'nueva_solicitud'
    )
  end
$$;

revoke execute on function public.request_alert_count(uuid) from public, anon;
grant execute on function public.request_alert_count(uuid) to authenticated;
