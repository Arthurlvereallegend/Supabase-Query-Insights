import { motion } from "framer-motion";
import { Package, AlertTriangle, ArrowUpDown, Search } from "lucide-react";
import { useInventario } from "@/hooks/use-inventario";
import { Input } from "@/components/ui/input";
import { useState } from "react";

export default function InventarioPage() {
  const { data: inventario, isLoading } = useInventario();
  const [search, setSearch] = useState("");

  const safeInventario = inventario || [];
  const filtered = safeInventario.filter(item => 
    item.nombre.toLowerCase().includes(search.toLowerCase())
  );

  const isLowStock = (cantidad: number, unidad: string) => {
    if (unidad === 'kg' && cantidad < 5) return true;
    if (unidad === 'pz' && cantidad < 10) return true;
    return false;
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 w-full">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold text-foreground">Inventario General</h1>
          <p className="text-muted-foreground mt-1">Control de existencias y resurtidos.</p>
        </div>
        
        <div className="relative w-full md:w-72">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input 
            placeholder="Buscar producto..." 
            className="pl-10 bg-card border-border"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      <div className="bg-card border border-border rounded-2xl shadow-xl overflow-hidden">
        <div className="overflow-x-auto">
          {isLoading ? (
            <div className="p-8 text-center text-muted-foreground">Cargando inventario...</div>
          ) : (
            <table className="w-full text-sm text-left">
              <thead className="text-xs text-muted-foreground uppercase bg-background/50 border-b border-border">
                <tr>
                  <th className="px-6 py-4 font-semibold">Producto</th>
                  <th className="px-6 py-4 font-semibold">
                    <div className="flex items-center gap-1 cursor-pointer hover:text-foreground transition-colors">
                      Existencia <ArrowUpDown className="w-3 h-3" />
                    </div>
                  </th>
                  <th className="px-6 py-4 font-semibold">Estado</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filtered.length === 0 ? (
                  <tr>
                    <td colSpan={3} className="px-6 py-12 text-center text-muted-foreground">
                      No se encontraron productos
                    </td>
                  </tr>
                ) : (
                  filtered.map((item, index) => {
                    const low = isLowStock(item.cantidad, item.unidad || '');
                    return (
                      <motion.tr 
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.05 }}
                        key={item.id} 
                        className={`hover:bg-background/40 transition-colors ${low ? 'bg-destructive/5' : ''}`}
                      >
                        <td className="px-6 py-4 flex items-center gap-3">
                          <div className={`p-2 rounded-lg ${low ? 'bg-destructive/20 text-destructive' : 'bg-primary/10 text-primary'}`}>
                            <Package className="w-5 h-5" />
                          </div>
                          <span className="font-medium text-foreground text-base">{item.nombre}</span>
                        </td>
                        <td className="px-6 py-4">
                          <span className={`text-lg font-bold ${low ? 'text-destructive' : 'text-foreground'}`}>
                            {item.cantidad}
                          </span>
                          <span className="text-muted-foreground ml-1">{item.unidad}</span>
                        </td>
                        <td className="px-6 py-4">
                          {low ? (
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border bg-destructive/10 text-destructive border-destructive/20">
                              <AlertTriangle className="w-3.5 h-3.5" />
                              Reabastecer
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border bg-emerald-500/10 text-emerald-500 border-emerald-500/20">
                              Óptimo
                            </span>
                          )}
                        </td>
                      </motion.tr>
                    );
                  })
                )}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}
