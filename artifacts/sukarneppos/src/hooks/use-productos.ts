import { useQuery } from "@tanstack/react-query";
import { supabase, type Producto } from "@/lib/supabase";

const FALLBACK_PRODUCTOS: Producto[] = [
  { id: 1, nombre: "Ribeye Premium", descripcion: "Corte grueso, marmoleo abundante. Ideal para parrilla.", precio: 450, categoria: "Cortes Premium", disponible: true },
  { id: 2, nombre: "Arrachera Marinada", descripcion: "Suave y jugosa, lista para asar.", precio: 280, categoria: "Especiales", disponible: true },
  { id: 3, nombre: "T-Bone", descripcion: "Lo mejor de dos mundos: lomo y filete.", precio: 390, categoria: "Cortes Premium", disponible: true },
  { id: 4, nombre: "Costilla Cargada", descripcion: "Lenta cocción para un sabor inolvidable.", precio: 210, categoria: "Para Ahumar", disponible: true }
];

export function useProductos() {
  return useQuery({
    queryKey: ["productos"],
    queryFn: async () => {
      try {
        const { data, error } = await supabase
          .from("productos")
          .select("*")
          .order("nombre");
        
        if (error) {
          console.warn("Supabase fetch failed, returning fallback products", error);
          return FALLBACK_PRODUCTOS;
        }
        
        if (!data || data.length === 0) {
          return FALLBACK_PRODUCTOS;
        }
        
        return data as Producto[];
      } catch (err) {
        console.warn("Error fetching productos", err);
        return FALLBACK_PRODUCTOS;
      }
    }
  });
}
