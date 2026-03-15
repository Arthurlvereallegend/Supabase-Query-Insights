-- ============================================================
-- SuKarNeppo'S — FIX MÍNIMO (solo ejecuta esto)
-- ============================================================

-- 1. Columnas faltantes en pedidos
alter table public.pedidos add column if not exists estado      text        default 'Pendiente';
alter table public.pedidos add column if not exists created_at  timestamptz default now();
alter table public.pedidos add column if not exists cliente_id  uuid;

-- 2. Tabla clientes
create table if not exists public.clientes (
  id          uuid        primary key default gen_random_uuid(),
  nombre      text        not null,
  telefono    text        unique,
  created_at  timestamptz not null default now()
);

-- 3. Tabla pedido_items (compatible con id bigint de pedidos)
create table if not exists public.pedido_items (
  id         bigserial  primary key,
  pedido_id  bigint     references public.pedidos(id) on delete cascade,
  producto   text       not null,
  cantidad   numeric    not null,
  precio     numeric    not null
);

-- 4. Políticas de acceso (anon)
alter table public.clientes     enable row level security;
alter table public.pedido_items enable row level security;

create policy if not exists "anon clientes select" on public.clientes     for select to anon using (true);
create policy if not exists "anon clientes insert" on public.clientes     for insert to anon with check (true);
create policy if not exists "anon items select"    on public.pedido_items for select to anon using (true);
create policy if not exists "anon items insert"    on public.pedido_items for insert to anon with check (true);

-- Si pedidos ya tiene RLS, agrega políticas
do $$ begin
  if not exists (
    select 1 from pg_policies
    where tablename = 'pedidos' and policyname = 'anon pedidos insert'
  ) then
    alter table public.pedidos enable row level security;
    create policy "anon pedidos insert" on public.pedidos for insert to anon with check (true);
    create policy "anon pedidos select" on public.pedidos for select to anon using (true);
    create policy "anon pedidos update" on public.pedidos for update to anon using (true) with check (true);
  end if;
end $$;

-- 5. RPC corregida — sin asumir que cliente_id existe de antemano
create or replace function public.crear_pedido(
  p_cliente_nombre   text,
  p_cliente_telefono text,
  p_items            jsonb
)
returns bigint
language plpgsql
security definer
set search_path = public
as $$
declare
  v_cliente_id  uuid;
  v_pedido_id   bigint;
  v_total       numeric := 0;
  item          jsonb;
  v_qty         numeric;
  v_precio      numeric;
begin

  -- Buscar o crear cliente
  select id into v_cliente_id from clientes
  where telefono = p_cliente_telefono limit 1;

  if v_cliente_id is null then
    insert into clientes(nombre, telefono)
    values(p_cliente_nombre, p_cliente_telefono)
    returning id into v_cliente_id;
  end if;

  -- Insertar pedido (usando columnas que seguro existen)
  insert into pedidos(cliente, cliente_id, total, estado)
  values(p_cliente_nombre, v_cliente_id, 0, 'Pendiente')
  returning id into v_pedido_id;

  -- Insertar items
  for item in select * from jsonb_array_elements(p_items) loop
    v_qty    := (item->>'cantidad')::numeric;
    v_precio := (item->>'precio')::numeric;

    insert into pedido_items(pedido_id, producto, cantidad, precio)
    values(v_pedido_id, item->>'producto', v_qty, v_precio);

    -- Descontar inventario (sin fallar si no encuentra el producto)
    update inventario
    set    cantidad   = greatest(0, cantidad - v_qty),
           updated_at = now()
    where  nombre ilike item->>'producto';

    v_total := v_total + (v_qty * v_precio);
  end loop;

  -- Actualizar total
  update pedidos set total = v_total where id = v_pedido_id;

  return v_pedido_id;

exception when others then raise;
end;
$$;

-- 6. Permiso anon en la RPC
revoke all on function public.crear_pedido(text, text, jsonb) from public;
grant  execute on function public.crear_pedido(text, text, jsonb) to anon;

-- 7. Realtime
alter publication supabase_realtime add table public.pedidos;
alter publication supabase_realtime add table public.inventario;
