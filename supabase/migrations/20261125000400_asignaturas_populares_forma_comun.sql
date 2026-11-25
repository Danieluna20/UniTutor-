-- "Asignaturas populares": mostrar la forma en que más estudiantes escribieron
-- la asignatura (p. ej. "Bases de Datos I"), no una variante cualquiera.
create or replace function public.popular_subjects(p_career_id smallint, p_limit integer default 6)
returns table (subject text, total bigint)
language sql stable security definer
set search_path = ''
as $$
  select mode() within group (order by r.subject_text), count(*)
    from public.requests r
   where r.career_id = p_career_id
     and r.created_at > now() - interval '90 days'
   group by r.subject_normalized
   order by count(*) desc, 1
   limit least(greatest(p_limit, 1), 20)
$$;
