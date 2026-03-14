import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase, type Pedido } from "@/lib/supabase";

export function usePedidos() {
  return useQuery({
    queryKey: ["pedidos"],
    queryFn: async () => {
      try {
        const { data, error } = await supabase
          .from("pedidos")
          .select("*, clientes(nombre, telefono)")
          .order("created_at", { ascending: false });

        if (error) {
          const { data: fallback, error: fallbackError } = await supabase
            .from("pedidos")
            .select("*")
            .order("created_at", { ascending: false });
          if (fallbackError) throw fallbackError;
          return (fallback || []) as Pedido[];
        }
        return (data || []) as Pedido[];
      } catch (err) {
        console.warn("Failed to fetch pedidos", err);
        return [];
      }
    }
  });
}

export interface ItemPedido {
  producto: string;
  cantidad: number;
  precio: number;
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
      const { data, error } = await supabase.rpc("crear_pedido", {
        p_cliente_nombre: cliente_nombre,
        p_cliente_telefono: cliente_telefono,
        p_items: items
      });
      if (error) throw error;
      return data as string;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["pedidos"] });
    }
  });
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
