-- ============================================================
-- HACER ADMINISTRADOR AL PRIMER USUARIO
-- 1) Antes crea tu usuario en Supabase: Authentication > Users > Add user > Create new user.
-- 2) Cambia SOLO el correo que está entre comillas (línea "where email = ...").
-- 3) Pega todo en SQL Editor > New query y presiona "Run".
-- ============================================================
insert into public.profiles (id, nombre, correo, role, activo)
select id, email, email, 'Administrador', true
from auth.users
where email = 'PON-AQUI-TU-CORREO@ejemplo.com'
on conflict (id) do update set role = 'Administrador', activo = true;
