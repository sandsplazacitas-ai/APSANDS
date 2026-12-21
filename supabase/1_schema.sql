-- ============================================================
-- SANDS PLAZA SPA · PASO ÚNICO DE BASE DE DATOS
-- Copia TODO este archivo, pégalo en Supabase > SQL Editor > New query y presiona "Run".
-- Se puede ejecutar más de una vez sin problema.
-- ============================================================

-- 1) Datos del sistema (ventas, clientes, citas, inventario, etc.)
create table if not exists public.app_state (
  id text primary key,
  data jsonb not null default '{}',
  updated_at timestamptz not null default now(),
  updated_by uuid references auth.users(id)
);

-- 2) Cuentas de acceso (quién puede entrar y con qué rol)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  nombre text,
  correo text,
  role text not null default 'Operario' check (role in ('Administrador','Vendedor','Operario')),
  activo boolean not null default false
);
alter table public.profiles add column if not exists correo text;
alter table public.profiles add column if not exists activo boolean not null default false;

-- 3) Cada usuario nuevo recibe su perfil, INACTIVO hasta que un administrador lo active
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, nombre, correo)
  values (new.id, coalesce(new.raw_user_meta_data->>'nombre', new.email), new.email)
  on conflict (id) do nothing;
  return new;
end $$;
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

create or replace function public.is_active() returns boolean
language sql security definer stable set search_path = public as $$
  select exists (select 1 from public.profiles where id = auth.uid() and activo)
$$;
create or replace function public.is_admin() returns boolean
language sql security definer stable set search_path = public as $$
  select exists (select 1 from public.profiles where id = auth.uid() and activo and role = 'Administrador')
$$;

-- 4) Seguridad: solo cuentas activas ven y guardan datos
-- Compras de insumos y productos: solo la propietaria (administrador) puede verlas
create table if not exists public.owner_data (
  id text primary key,
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);
alter table public.owner_data enable row level security;
drop policy if exists "propietaria: todo" on public.owner_data;
create policy "propietaria: todo" on public.owner_data for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

alter table public.app_state enable row level security;
alter table public.profiles enable row level security;

drop policy if exists "estado: todo" on public.app_state;
create policy "estado: todo" on public.app_state for all to authenticated
  using (public.is_active()) with check (public.is_active());

drop policy if exists "perfil: ver" on public.profiles;
drop policy if exists "perfil: editar" on public.profiles;
create policy "perfil: ver" on public.profiles for select to authenticated
  using (id = auth.uid() or public.is_admin());
create policy "perfil: editar" on public.profiles for update to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- 5) Cambios en tiempo real entre equipos
do $$ begin
  alter publication supabase_realtime add table public.app_state;
exception when others then
  null; -- ya estaba agregada: no pasa nada
end $$;

-- 6) Carpeta de fotos (se crea sola; pública para mostrar las fotos de servicios y productos)
insert into storage.buckets (id, name, public) values ('fotos', 'fotos', true)
on conflict (id) do nothing;
drop policy if exists "fotos: ver" on storage.objects;
drop policy if exists "fotos: subir" on storage.objects;
drop policy if exists "fotos: cambiar" on storage.objects;
drop policy if exists "fotos: borrar" on storage.objects;
create policy "fotos: ver" on storage.objects for select using (bucket_id = 'fotos');
create policy "fotos: subir" on storage.objects for insert to authenticated
  with check (bucket_id = 'fotos' and public.is_active());
create policy "fotos: cambiar" on storage.objects for update to authenticated
  using (bucket_id = 'fotos' and public.is_active());
create policy "fotos: borrar" on storage.objects for delete to authenticated
  using (bucket_id = 'fotos' and public.is_active());

-- 6b) Carpeta PRIVADA para las fotos de los clientes (historia estética)
insert into storage.buckets (id, name, public) values ('historias', 'historias', false)
on conflict (id) do nothing;
drop policy if exists "historias: ver" on storage.objects;
drop policy if exists "historias: subir" on storage.objects;
drop policy if exists "historias: cambiar" on storage.objects;
drop policy if exists "historias: borrar" on storage.objects;
create policy "historias: ver" on storage.objects for select to authenticated
  using (bucket_id = 'historias' and public.is_active());
create policy "historias: subir" on storage.objects for insert to authenticated
  with check (bucket_id = 'historias' and public.is_active());
create policy "historias: cambiar" on storage.objects for update to authenticated
  using (bucket_id = 'historias' and public.is_active());
create policy "historias: borrar" on storage.objects for delete to authenticated
  using (bucket_id = 'historias' and public.is_active());

-- 7) Vistas con formato de tabla para analizar en Excel, Power BI o Looker Studio
create or replace view public.v_clientes with (security_invoker = true) as
select c->>'n' as nombre, c->>'a' as apellido, c->>'t' as telefono, c->>'d' as registro
from public.app_state a, jsonb_array_elements((a.data->>'json')::jsonb->'clients') c
where a.id = 'main';

create or replace view public.v_ventas with (security_invoker = true) as
select s->>'d' as fecha, s->>'c' as cliente, s->>'v' as vendedor, s->>'pay' as pago,
       l->>'n' as detalle, (l->>'q')::int as cantidad, (l->>'p')::numeric as precio,
       coalesce((l->>'dc')::numeric, 0) as descuento_pct, l->>'o' as atendido_por,
       coalesce(s->>'cp', '') as cupon, (s->>'fact') is not null as factura
from public.app_state a,
     jsonb_array_elements((a.data->>'json')::jsonb->'sales') s,
     jsonb_array_elements(s->'lines') l
where a.id = 'main';

create or replace view public.v_citas with (security_invoker = true) as
select x->>'d' as fecha, x->>'h' as hora, x->>'s' as servicio, x->>'st' as estado, x->>'pk' as sesion_paquete
from public.app_state a, jsonb_array_elements((a.data->>'json')::jsonb->'appts') x
where a.id = 'main';

-- 8) ARCHIVO PERMANENTE de cierres (día y mes) y anulaciones
-- Solo se puede AGREGAR. No existe ninguna regla para modificar ni borrar:
-- ni el administrador puede borrarlos desde el sistema.
create table if not exists public.archivo_cierres (
  id bigint generated always as identity primary key,
  tipo text not null check (tipo in ('dia','mes','anulacion')),
  periodo text not null,
  data jsonb not null,
  por text,
  user_id uuid,
  creado timestamptz not null default now()
);
create index if not exists archivo_cierres_idx on public.archivo_cierres (tipo, periodo);
alter table public.archivo_cierres enable row level security;
drop policy if exists "archivo: ver" on public.archivo_cierres;
drop policy if exists "archivo: agregar" on public.archivo_cierres;
create policy "archivo: ver" on public.archivo_cierres for select to authenticated using (public.is_active());
create policy "archivo: agregar" on public.archivo_cierres for insert to authenticated with check (public.is_active());
revoke update, delete, truncate on public.archivo_cierres from anon, authenticated;

-- 9) Copias completas de los datos (historias estéticas, ventas, citas...) en cada cierre
-- Las puede LEER solo el administrador; las puede AGREGAR cualquier cuenta activa al cerrar el día.
create table if not exists public.respaldos (
  id bigint generated always as identity primary key,
  periodo text not null,
  data jsonb not null,
  user_id uuid,
  creado timestamptz not null default now()
);
alter table public.respaldos enable row level security;
drop policy if exists "respaldos: ver" on public.respaldos;
drop policy if exists "respaldos: agregar" on public.respaldos;
create policy "respaldos: ver" on public.respaldos for select to authenticated using (public.is_admin());
create policy "respaldos: agregar" on public.respaldos for insert to authenticated with check (public.is_active());
revoke update, delete, truncate on public.respaldos from anon, authenticated;
