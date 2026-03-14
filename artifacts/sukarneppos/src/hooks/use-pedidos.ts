import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase, type Pedido } from "@/lib/supabase";

export function usePedidos() {
  return useQuery({
    queryKey: ["pedidos"],
    queryFn: async () => {
      try {
        const { data, error } = await supabase
          .from("pedidos")
          .select("*")
          .order("created_at", { ascending: false });
          
        if (error) throw error;
        return (data || []) as Pedido[];
      } catch (err) {
        console.warn("Failed to fetch pedidos", err);
        return [];
      }
    }
  });
}

export function useCreatePedido() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (nuevoPedido: Omit<Pedido, "id" | "created_at">) => {
      const { data, error } = await supabase
        .from("pedidos")
        .insert([nuevoPedido])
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

export function useUpdatePedidoEstado() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, estado }: { id: number; estado: string }) => {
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
