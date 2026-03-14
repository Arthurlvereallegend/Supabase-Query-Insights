import { useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { useQueryClient } from "@tanstack/react-query";
import { supabase, type Inventario } from "@/lib/supabase";

const FALLBACK_INVENTARIO: Inventario[] = [
  { id: 1, nombre: "Ribeye Premium", cantidad: 45, unidad: "kg" },
  { id: 2, nombre: "Arrachera Marinada", cantidad: 12, unidad: "kg" },
  { id: 3, nombre: "T-Bone", cantidad: 8, unidad: "kg" },
  { id: 4, nombre: "Costilla Cargada", cantidad: 3, unidad: "kg" },
  { id: 5, nombre: "Sal Ahumada", cantidad: 20, unidad: "pz" }
];

export function useInventario() {
  const queryClient = useQueryClient();

  useEffect(() => {
    const channel = supabase
      .channel("inventario-realtime")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "inventario" },
        () => queryClient.invalidateQueries({ queryKey: ["inventario"] })
      )
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, [queryClient]);

  return useQuery({
    queryKey: ["inventario"],
    queryFn: async () => {
      try {
        const { data, error } = await supabase
          .from("inventario")
          .select("*")
          .order("cantidad", { ascending: true });

        if (error) {
          console.warn("Supabase fetch failed, returning fallback inventory", error);
          return FALLBACK_INVENTARIO;
        }

        if (!data || data.length === 0) return FALLBACK_INVENTARIO;
        return data as Inventario[];
      } catch (err) {
        console.warn("Error fetching inventario", err);
        return FALLBACK_INVENTARIO;
      }
    },
    staleTime: 30_000,
    retry: 2
  });
}
