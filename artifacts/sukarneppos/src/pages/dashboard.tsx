import { useState } from "react";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { motion } from "framer-motion";
import { 
  TrendingUp, Users, ShoppingBag, Plus, 
  CheckCircle2, Clock, Truck, MoreVertical 
} from "lucide-react";

import { usePedidos, useCreatePedido, useUpdatePedidoEstado } from "@/hooks/use-pedidos";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Form, FormField, FormItem, FormLabel, FormControl, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";

// Form Schema
const pedidoSchema = z.object({
  cliente: z.string().min(2, "Nombre muy corto"),
  corte: z.string().min(2, "Corte requerido"),
  kilos: z.coerce.number().min(0.1, "Mínimo 0.1 kg"),
  total: z.coerce.number().min(1, "Total requerido"),
  estado: z.string().default("Pendiente")
});

type PedidoForm = z.infer<typeof pedidoSchema>;

export default function Dashboard() {
  const { data: pedidos, isLoading } = usePedidos();
  const createMutation = useCreatePedido();
  const updateStatusMutation = useUpdatePedidoEstado();
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const form = useForm<PedidoForm>({
    resolver: zodResolver(pedidoSchema),
    defaultValues: {
      cliente: "",
      corte: "",
      kilos: 1,
      total: 0,
      estado: "Pendiente"
    }
  });

  const onSubmit = async (data: PedidoForm) => {
    try {
      await createMutation.mutateAsync(data);
      setIsDialogOpen(false);
      form.reset();
    } catch (err) {
      console.error(err);
    }
  };

  // Safe fallback calculation
  const safePedidos = pedidos || [];
  const today = new Date().toISOString().split('T')[0];
  const pedidosHoy = safePedidos.filter(p => p.created_at?.startsWith(today)).length;
  const ventasHoy = safePedidos
    .filter(p => p.created_at?.startsWith(today))
    .reduce((acc, p) => acc + (Number(p.total) || 0), 0);
  const pedidosPendientes = safePedidos.filter(p => p.estado === "Pendiente").length;

  const getStatusColor = (status: string) => {
    switch (status?.toLowerCase()) {
      case 'entregado': return 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20';
      case 'preparando': return 'bg-blue-500/10 text-blue-500 border-blue-500/20';
      case 'pendiente': return 'bg-amber-500/10 text-amber-500 border-amber-500/20';
      default: return 'bg-zinc-500/10 text-zinc-400 border-zinc-500/20';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status?.toLowerCase()) {
      case 'entregado': return <CheckCircle2 className="w-4 h-4 mr-1.5" />;
      case 'preparando': return <Truck className="w-4 h-4 mr-1.5" />;
      default: return <Clock className="w-4 h-4 mr-1.5" />;
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 w-full">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold text-foreground">Dashboard PPOS</h1>
          <p className="text-muted-foreground mt-1">Gestión de pedidos e ingresos diarios.</p>
        </div>
        
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <button className="flex items-center gap-2 px-5 py-2.5 bg-primary text-white rounded-xl font-medium hover:bg-primary/90 transition-colors shadow-lg shadow-primary/20 hover:shadow-primary/30">
              <Plus className="w-5 h-5" />
              Nuevo Pedido
            </button>
          </DialogTrigger>
          <DialogContent className="bg-card border-border sm:max-w-[500px]">
            <DialogHeader>
              <DialogTitle className="font-display text-xl text-foreground">Registrar Pedido</DialogTitle>
            </DialogHeader>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 py-4">
                <FormField control={form.control} name="cliente" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Nombre del Cliente</FormLabel>
                    <FormControl><Input placeholder="Ej. Juan Pérez" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
                <div className="grid grid-cols-2 gap-4">
                  <FormField control={form.control} name="corte" render={({ field }) => (
                    <FormItem>
                      <FormLabel>Corte / Producto</FormLabel>
                      <FormControl><Input placeholder="Ej. Ribeye" {...field} /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )} />
                  <FormField control={form.control} name="kilos" render={({ field }) => (
                    <FormItem>
                      <FormLabel>Kilos</FormLabel>
                      <FormControl><Input type="number" step="0.1" {...field} /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )} />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <FormField control={form.control} name="total" render={({ field }) => (
                    <FormItem>
                      <FormLabel>Total ($)</FormLabel>
                      <FormControl><Input type="number" {...field} /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )} />
                  <FormField control={form.control} name="estado" render={({ field }) => (
                    <FormItem>
                      <FormLabel>Estado</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger><SelectValue placeholder="Estado" /></SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="Pendiente">Pendiente</SelectItem>
                          <SelectItem value="Preparando">Preparando</SelectItem>
                          <SelectItem value="Entregado">Entregado</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )} />
                </div>
                <DialogFooter className="pt-4">
                  <button 
                    type="submit" 
                    disabled={createMutation.isPending}
                    className="w-full bg-primary hover:bg-primary/90 text-white font-medium py-3 rounded-xl transition-all disabled:opacity-50"
                  >
                    {createMutation.isPending ? "Guardando..." : "Crear Pedido"}
                  </button>
                </DialogFooter>
              </form>
            </Form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="bg-card border border-border p-6 rounded-2xl shadow-lg">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-muted-foreground text-sm font-medium mb-1">Ventas de Hoy</p>
              <h3 className="text-3xl font-bold text-foreground">${ventasHoy.toLocaleString('es-MX')}</h3>
            </div>
            <div className="bg-primary/10 p-3 rounded-xl"><TrendingUp className="w-6 h-6 text-primary" /></div>
          </div>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="bg-card border border-border p-6 rounded-2xl shadow-lg">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-muted-foreground text-sm font-medium mb-1">Pedidos de Hoy</p>
              <h3 className="text-3xl font-bold text-foreground">{pedidosHoy}</h3>
            </div>
            <div className="bg-blue-500/10 p-3 rounded-xl"><ShoppingBag className="w-6 h-6 text-blue-500" /></div>
          </div>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="bg-card border border-border p-6 rounded-2xl shadow-lg">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-muted-foreground text-sm font-medium mb-1">Pendientes</p>
              <h3 className="text-3xl font-bold text-foreground">{pedidosPendientes}</h3>
            </div>
            <div className="bg-amber-500/10 p-3 rounded-xl"><Users className="w-6 h-6 text-amber-500" /></div>
          </div>
        </motion.div>
      </div>

      {/* Orders Table */}
      <div className="bg-card border border-border rounded-2xl shadow-xl overflow-hidden">
        <div className="px-6 py-5 border-b border-border bg-background/50 flex justify-between items-center">
          <h2 className="text-lg font-bold">Historial de Pedidos</h2>
        </div>
        
        <div className="overflow-x-auto">
          {isLoading ? (
            <div className="p-8 text-center text-muted-foreground">Cargando pedidos...</div>
          ) : safePedidos.length === 0 ? (
            <div className="p-12 text-center flex flex-col items-center">
              <ShoppingBag className="w-12 h-12 text-muted-foreground/30 mb-4" />
              <h3 className="text-lg font-medium text-foreground">No hay pedidos</h3>
              <p className="text-muted-foreground">Crea tu primer pedido para empezar.</p>
            </div>
          ) : (
            <table className="w-full text-sm text-left">
              <thead className="text-xs text-muted-foreground uppercase bg-background/50 border-b border-border">
                <tr>
                  <th className="px-6 py-4 font-semibold">Cliente</th>
                  <th className="px-6 py-4 font-semibold">Pedido</th>
                  <th className="px-6 py-4 font-semibold">Fecha</th>
                  <th className="px-6 py-4 font-semibold">Total</th>
                  <th className="px-6 py-4 font-semibold">Estado</th>
                  <th className="px-6 py-4 font-semibold text-right">Acción</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {safePedidos.map((pedido) => (
                  <tr key={pedido.id} className="hover:bg-background/40 transition-colors">
                    <td className="px-6 py-4 font-medium text-foreground">{pedido.cliente}</td>
                    <td className="px-6 py-4">
                      <div>{pedido.corte}</div>
                      <div className="text-xs text-muted-foreground">{pedido.kilos} kg</div>
                    </td>
                    <td className="px-6 py-4 text-muted-foreground">
                      {pedido.created_at ? format(new Date(pedido.created_at), "d MMM, h:mm a", { locale: es }) : "N/A"}
                    </td>
                    <td className="px-6 py-4 font-medium">${pedido.total}</td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium border ${getStatusColor(pedido.estado || '')}`}>
                        {getStatusIcon(pedido.estado || '')}
                        {pedido.estado || 'Pendiente'}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <button className="p-2 hover:bg-secondary rounded-lg text-muted-foreground transition-colors">
                            <MoreVertical className="w-4 h-4" />
                          </button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="w-40 border-border bg-card">
                          <DropdownMenuItem 
                            onClick={() => updateStatusMutation.mutate({ id: pedido.id, estado: "Pendiente" })}
                            className="text-amber-500 focus:text-amber-500 cursor-pointer"
                          >
                            Marcar Pendiente
                          </DropdownMenuItem>
                          <DropdownMenuItem 
                            onClick={() => updateStatusMutation.mutate({ id: pedido.id, estado: "Preparando" })}
                            className="text-blue-500 focus:text-blue-500 cursor-pointer"
                          >
                            Marcar Preparando
                          </DropdownMenuItem>
                          <DropdownMenuItem 
                            onClick={() => updateStatusMutation.mutate({ id: pedido.id, estado: "Entregado" })}
                            className="text-emerald-500 focus:text-emerald-500 cursor-pointer"
                          >
                            Marcar Entregado
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}
