-- ============================================================
-- CORRECCIÓN: RPC crear_pedido() compatible con id BIGINT
-- Ejecuta esto en Supabase SQL Editor si el anterior falló
-- ============================================================

-- Primero asegura que la tabla clientes existe
create table if not exists public.clientes (
  id        uuid        primary key default gen_random_uuid(),
  nombre    text        not null,
  telefono  text        unique,
  created_at timestamptz not null default now()
);

-- Política para que anon pueda insertar clientes
do $$ begin
  if not exists (
    select 1 from pg_policies where tablename='clientes' and policyname='anon insertar clientes'
  ) then
    alter table public.clientes enable row level security;
    create policy "anon insertar clientes" on public.clientes for insert to anon with check (true);
    create policy "anon leer clientes"    on public.clientes for select to anon using (true);
  end if;
end $$;

-- Agrega columnas a pedidos si no existen
alter table public.pedidos add column if not exists cliente_id uuid;
alter table public.pedidos add column if not exists estado    text    default 'Pendiente';
alter table public.pedidos add column if not exists created_at timestamptz default now();

-- Tabla pedido_items compatible con id bigint en pedidos
create table if not exists public.pedido_items (
  id         bigserial  primary key,
  pedido_id  bigint     references public.pedidos(id) on delete cascade,
  producto   text       not null,
  cantidad   numeric    not null,
  precio     numeric    not null
);

-- Políticas para pedido_items
do $$ begin
  if not exists (
    select 1 from pg_policies where tablename='pedido_items' and policyname='anon insertar items'
  ) then
    alter table public.pedido_items enable row level security;
    create policy "anon insertar items" on public.pedido_items for insert to anon with check (true);
    create policy "anon leer items"    on public.pedido_items for select to anon using (true);
  end if;
end $$;

-- Políticas para pedidos (anon puede insertar y actualizar)
do $$ begin
  if not exists (
    select 1 from pg_policies where tablename='pedidos' and policyname='anon insertar pedidos'
  ) then
    alter table public.pedidos enable row level security;
    create policy "anon insertar pedidos"  on public.pedidos for insert to anon with check (true);
    create policy "anon leer pedidos"      on public.pedidos for select to anon using (true);
    create policy "anon actualizar estado" on public.pedidos for update to anon using (true) with check (true);
  end if;
end $$;

-- ============================================================
-- RPC crear_pedido() — versión con id BIGINT para pedidos
-- ============================================================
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

  -- 3. Insertar en pedidos con columnas existentes
  insert into pedidos (
    cliente,
    cliente_id,
    total,
    estado
  )
  values (
    p_cliente_nombre,
    v_cliente_id,
    0,
    'Pendiente'
  )
  returning id into v_pedido_id;

  -- 4. Insertar items y descontar inventario
  for item in select * from jsonb_array_elements(p_items)
  loop
    v_qty    := (item->>'cantidad')::numeric;
    v_precio := (item->>'precio')::numeric;

    insert into pedido_items (pedido_id, producto, cantidad, precio)
    values (v_pedido_id, item->>'producto', v_qty, v_precio);

    -- Descontar inventario por nombre (soft — no falla si no encuentra)
    update inventario
    set    cantidad   = greatest(0, cantidad - v_qty),
           updated_at = now()
    where  nombre ilike item->>'producto';

    v_total := v_total + (v_qty * v_precio);
  end loop;

  -- 5. Actualizar total
  update pedidos set total = v_total where id = v_pedido_id;

  return v_pedido_id;

exception
  when others then raise;
end;
$$;

-- Permiso para anon
revoke all on function public.crear_pedido(text, text, jsonb) from public;
grant execute on function public.crear_pedido(text, text, jsonb) to anon;

-- Activar realtime (si no estaba)
alter publication supabase_realtime add table public.pedidos;
alter publication supabase_realtime add table public.inventario;
