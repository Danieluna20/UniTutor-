-- Hallazgos del revisor de seguridad de Supabase (db advisors).

-- Funciones de trigger: nadie debe poder llamarlas por la API. Los triggers
-- se siguen disparando: Postgres no revisa EXECUTE al dispararlos.
revoke execute on function
  public.handle_new_user(),
  public.requests_before_insert(),
  public.requests_after_insert(),
  public.sync_participant_count(),
  public.set_updated_at()
from public, anon, authenticated;

-- Funciones de apoyo de las políticas RLS: solo usuarios con sesión.
revoke execute on function
  public.is_request_member(uuid),
  public.is_request_student_side(uuid),
  public.was_alerted(uuid)
from public, anon;

grant execute on function
  public.is_request_member(uuid),
  public.is_request_student_side(uuid),
  public.was_alerted(uuid)
to authenticated;
