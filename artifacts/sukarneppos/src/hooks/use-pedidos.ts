import { useEffect, useCallback } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase, type Pedido } from "@/lib/supabase";

const OFFLINE_KEY = "sukarneppos_offline_queue";

export interface ItemPedido {
  producto: string;
  cantidad: number;
  precio: number;
}

export interface OrdenOffline {
  cliente_nombre: string;
  cliente_telefono: string;
  items: ItemPedido[];
  queued_at: string;
}

function readQueue(): OrdenOffline[] {
  try {
    return JSON.parse(localStorage.getItem(OFFLINE_KEY) ?? "[]");
  } catch {
    return [];
  }
}

function writeQueue(queue: OrdenOffline[]) {
  localStorage.setItem(OFFLINE_KEY, JSON.stringify(queue));
}

function enqueueOffline(order: Omit<OrdenOffline, "queued_at">) {
  const q = readQueue();
  q.push({ ...order, queued_at: new Date().toISOString() });
  writeQueue(q);
}

async function flushOne(order: OrdenOffline) {
  const { error } = await supabase.rpc("crear_pedido", {
    p_cliente_nombre: order.cliente_nombre,
    p_cliente_telefono: order.cliente_telefono,
    p_items: order.items
  });
  return !error;
}

export function getPendingOfflineCount(): number {
  return readQueue().length;
}

export function usePedidos() {
  const queryClient = useQueryClient();

  useEffect(() => {
    const channel = supabase
      .channel("pedidos-realtime")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "pedidos" },
        () => queryClient.invalidateQueries({ queryKey: ["pedidos"] })
      )
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, [queryClient]);

  return useQuery({
    queryKey: ["pedidos"],
    queryFn: async () => {
      try {
        const { data, error } = await supabase
          .from("pedidos")
          .select("*, clientes(nombre, telefono)")
          .order("id", { ascending: false });

        if (error) {
          const { data: fallback, error: fallbackError } = await supabase
            .from("pedidos")
            .select("*")
            .order("id", { ascending: false });
          if (fallbackError) throw fallbackError;
          return (fallback || []) as Pedido[];
        }
        return (data || []) as Pedido[];
      } catch (err) {
        console.warn("Failed to fetch pedidos", err);
        return [];
      }
    },
    staleTime: 30_000,
    retry: 2
  });
}

export function useCrearPedidoRPC() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      cliente_nombre,
      cliente_telefono,
      items
    }: {
      cliente_nombre: string;
      cliente_telefono: string;
      items: ItemPedido[];
    }) => {
      const order = { cliente_nombre, cliente_telefono, items };

      if (!navigator.onLine) {
        enqueueOffline(order);
        return "offline";
      }

      const total = items.reduce((s, i) => s + i.cantidad * i.precio, 0);

      // 1. Intentar con la RPC crear_pedido
      const { data, error } = await supabase.rpc("crear_pedido", {
        p_cliente_nombre: cliente_nombre,
        p_cliente_telefono: cliente_telefono,
        p_items: items
      });

      if (!error) return data as string;

      console.warn("RPC crear_pedido falló, intentando INSERT directo:", error.message);

      // 2. Fallback: INSERT directo en pedidos
      const { data: fallback, error: fallbackError } = await supabase
        .from("pedidos")
        .insert({
          cliente: cliente_nombre,
          total,
          estado: "Pendiente",
          corte: items.map(i => i.producto).join(", "),
          kilos: items.reduce((s, i) => s + i.cantidad, 0)
        })
        .select()
        .single();

      if (fallbackError) {
        enqueueOffline(order);
        throw new Error(
          `RPC: ${error.message} | INSERT: ${fallbackError.message}`
        );
      }

      return String((fallback as { id: string | number }).id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["pedidos"] });
      queryClient.invalidateQueries({ queryKey: ["inventario"] });
    },
    retry: 0
  });
}

export function useOfflineSync() {
  const queryClient = useQueryClient();

  const sync = useCallback(async () => {
    const queue = readQueue();
    if (queue.length === 0) return 0;

    const results = await Promise.all(queue.map(flushOne));
    const remaining = queue.filter((_, i) => !results[i]);
    writeQueue(remaining);

    const synced = queue.length - remaining.length;
    if (synced > 0) {
      queryClient.invalidateQueries({ queryKey: ["pedidos"] });
      queryClient.invalidateQueries({ queryKey: ["inventario"] });
    }
    return synced;
  }, [queryClient]);

  useEffect(() => {
    const handleOnline = () => sync();
    window.addEventListener("online", handleOnline);
    if (navigator.onLine) sync();
    return () => window.removeEventListener("online", handleOnline);
  }, [sync]);

  return { sync, pendingCount: getPendingOfflineCount() };
}

export function useUpdatePedidoEstado() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, estado }: { id: string; estado: string }) => {
      const { data, error } = await supabase
        .from("pedidos")
        .update({ estado })
        .eq("id", id)
        .select()
        .single();
      if (error) throw error;
      return data as Pedido;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["pedidos"] });
    }
  });
}
