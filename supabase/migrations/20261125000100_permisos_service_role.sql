-- Los proyectos nuevos de Supabase no dan permisos de datos automáticos a
-- service_role sobre las tablas nuevas. service_role es el rol de la clave
-- secreta, que solo se usa en el servidor (envío de correos, datos de
-- ejemplo) y por diseño ignora RLS.
grant select, insert, update, delete on all tables in schema public to service_role;

-- Y para las tablas que se creen en migraciones futuras.
alter default privileges for role postgres in schema public
  grant select, insert, update, delete on tables to service_role;
