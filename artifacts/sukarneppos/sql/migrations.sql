-- ============================================================
-- SuKarNeppo'S POS — SQL Completo para Supabase SQL Editor
-- Ejecuta cada bloque en orden. Los IF NOT EXISTS evitan conflictos.
-- ============================================================


-- ─────────────────────────────────────────────────────────────
-- 1) TABLAS BASE
-- ─────────────────────────────────────────────────────────────

create table if not exists public.clientes (
  id        uuid        primary key default gen_random_uuid(),
  nombre    text        not null,
  telefono  text        unique,
  created_at timestamptz not null default now()
);

create table if not exists public.productos (
  id          uuid        primary key default gen_random_uuid(),
  nombre      text        not null,
  precio      numeric     not null default 0,
  categoria   text,
  disponible  boolean     not null default true,
  created_at  timestamptz not null default now()
);

-- Agrega columnas a pedidos si no existen
alter table public.pedidos
  add column if not exists cliente_id uuid references public.clientes(id);

alter table public.pedidos
  add column if not exists user_id uuid references auth.users(id);

alter table public.pedidos
  add column if not exists created_at timestamptz not null default now();

alter table public.pedidos
  add column if not exists estado text not null default 'Pendiente';

create table if not exists public.pedido_items (
  id          bigserial   primary key,
  pedido_id   uuid        not null references public.pedidos(id) on delete cascade,
  producto    text        not null,
  cantidad    numeric     not null,
  precio      numeric     not null
);


-- ─────────────────────────────────────────────────────────────
-- 2) HABILITAR REALTIME
-- ─────────────────────────────────────────────────────────────

alter publication supabase_realtime add table public.pedidos;
alter publication supabase_realtime add table public.inventario;
alter publication supabase_realtime add table public.pedido_items;


-- ─────────────────────────────────────────────────────────────
-- 3) ACTIVAR RLS
-- ─────────────────────────────────────────────────────────────

alter table public.productos    enable row level security;
alter table public.inventario   enable row level security;
alter table public.pedidos      enable row level security;
alter table public.reposicion   enable row level security;
alter table public.clientes     enable row level security;
alter table public.pedido_items enable row level security;


-- ─────────────────────────────────────────────────────────────
-- 4) POLÍTICAS DE ACCESO (anon puede leer — TEMPORAL sin auth)
-- ─────────────────────────────────────────────────────────────

-- Productos: lectura pública
create policy if not exists "anon puede leer productos"
  on public.productos for select to anon using (true);

-- Inventario: lectura pública
create policy if not exists "anon puede leer inventario"
  on public.inventario for select to anon using (true);

-- Pedidos: lectura pública temporal
create policy if not exists "anon puede leer pedidos"
  on public.pedidos for select to anon using (true);

-- Pedidos: anon puede insertar (via RPC)
create policy if not exists "anon puede insertar pedidos"
  on public.pedidos for insert to anon with check (true);

-- Pedidos: anon puede actualizar estado
create policy if not exists "anon puede actualizar estado pedido"
  on public.pedidos for update to anon using (true) with check (true);

-- Clientes: anon puede leer/insertar (via RPC)
create policy if not exists "anon puede leer clientes"
  on public.clientes for select to anon using (true);

create policy if not exists "anon puede insertar clientes"
  on public.clientes for insert to anon with check (true);

-- Pedido items: lectura y escritura pública (via RPC)
create policy if not exists "anon puede leer pedido_items"
  on public.pedido_items for select to anon using (true);

create policy if not exists "anon puede insertar pedido_items"
  on public.pedido_items for insert to anon with check (true);

-- Reposicion: lectura pública
create policy if not exists "anon puede leer reposicion"
  on public.reposicion for select to anon using (true);


-- ─────────────────────────────────────────────────────────────
-- 5) RPC crear_pedido() CON DESCUENTO DE INVENTARIO
-- ─────────────────────────────────────────────────────────────

create or replace function public.crear_pedido(
  p_cliente_nombre  text,
  p_cliente_telefono text,
  p_items           jsonb
)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_cliente_id uuid;
  v_pedido_id  uuid;
  v_total      numeric := 0;
  item         jsonb;
  v_qty        numeric;
  v_precio     numeric;
begin

  -- 1. Buscar cliente por teléfono
  select id into v_cliente_id
  from clientes
  where telefono = p_cliente_telefono
  limit 1;

  -- 2. Crear cliente si no existe
  if v_cliente_id is null then
    insert into clientes (nombre, telefono)
    values (p_cliente_nombre, p_cliente_telefono)
    returning id into v_cliente_id;
  end if;

  -- 3. Crear pedido con total = 0 (se actualiza al final)
  insert into pedidos (cliente_id, total, estado)
  values (v_cliente_id, 0, 'Pendiente')
  returning id into v_pedido_id;

  -- 4. Insertar items y descontar inventario
  for item in select * from jsonb_array_elements(p_items)
  loop
    v_qty   := (item->>'cantidad')::numeric;
    v_precio := (item->>'precio')::numeric;

    -- Insertar item del pedido
    insert into pedido_items (pedido_id, producto, cantidad, precio)
    values (
      v_pedido_id,
      item->>'producto',
      v_qty,
      v_precio
    );

    -- Descontar inventario (busca por nombre del producto)
    update inventario
    set cantidad   = greatest(0, cantidad - v_qty),
        updated_at = now()
    where nombre ilike item->>'producto';

    -- Acumular total
    v_total := v_total + (v_qty * v_precio);
  end loop;

  -- 5. Actualizar total del pedido
  update pedidos
  set total = v_total
  where id = v_pedido_id;

  return v_pedido_id;

exception
  when others then
    -- Rollback automático de la transacción
    raise;
end;
$$;

-- Permiso de ejecución para anon (sin auth por ahora)
grant execute on function public.crear_pedido(text, text, jsonb) to anon;


-- ─────────────────────────────────────────────────────────────
-- CUANDO ACTIVES SUPABASE AUTH — reemplaza políticas anon con:
-- ─────────────────────────────────────────────────────────────
/*
-- Ejemplo: pedidos solo visibles por su dueño
drop policy if exists "anon puede leer pedidos" on public.pedidos;
create policy "propietario puede ver sus pedidos"
  on public.pedidos for select
  to authenticated
  using (user_id = auth.uid());

create policy "propietario puede crear pedidos"
  on public.pedidos for insert
  to authenticated
  with check (user_id = auth.uid());

-- Actualiza crear_pedido() para guardar user_id:
-- En el INSERT de pedidos agrega: user_id = auth.uid()
*/
