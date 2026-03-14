import { useState, useEffect } from "react";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import { useForm, useFieldArray } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { motion } from "framer-motion";
import {
  TrendingUp, ShoppingBag, Clock, Plus, Trash2,
  CheckCircle2, Truck, MoreVertical, PackagePlus,
  Wifi, WifiOff, RefreshCw
} from "lucide-react";

import { usePedidos, useCrearPedidoRPC, useUpdatePedidoEstado, useOfflineSync, getPendingOfflineCount } from "@/hooks/use-pedidos";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Form, FormField, FormItem, FormLabel, FormControl, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";

const itemSchema = z.object({
  producto: z.string().min(1, "Requerido"),
  cantidad: z.coerce.number().min(1, "Mín. 1"),
  precio: z.coerce.number().min(0.01, "Requerido")
});

const pedidoSchema = z.object({
  cliente_nombre: z.string().min(2, "Nombre muy corto"),
  cliente_telefono: z.string().min(7, "Teléfono inválido"),
  items: z.array(itemSchema).min(1, "Agrega al menos un producto")
});

type PedidoForm = z.infer<typeof pedidoSchema>;

export default function Dashboard() {
  const { data: pedidos, isLoading } = usePedidos();
  const crearPedido = useCrearPedidoRPC();
  const updateStatus = useUpdatePedidoEstado();
  const { sync } = useOfflineSync();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [offlinePending, setOfflinePending] = useState(getPendingOfflineCount());

  useEffect(() => {
    const up = () => { setIsOnline(true); setOfflinePending(getPendingOfflineCount()); };
    const down = () => setIsOnline(false);
    window.addEventListener("online", up);
    window.addEventListener("offline", down);
    return () => { window.removeEventListener("online", up); window.removeEventListener("offline", down); };
  }, []);

  const form = useForm<PedidoForm>({
    resolver: zodResolver(pedidoSchema),
    defaultValues: {
      cliente_nombre: "",
      cliente_telefono: "",
      items: [{ producto: "", cantidad: 1, precio: 0 }]
    }
  });

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: "items"
  });

  const watchItems = form.watch("items");
  const total = watchItems.reduce(
    (acc, item) => acc + (Number(item.cantidad) || 0) * (Number(item.precio) || 0),
    0
  );

  const onSubmit = async (data: PedidoForm) => {
    setErrorMsg(null);
    try {
      await crearPedido.mutateAsync({
        cliente_nombre: data.cliente_nombre,
        cliente_telefono: data.cliente_telefono,
        items: data.items
      });
      setOfflinePending(getPendingOfflineCount());
      setIsDialogOpen(false);
      form.reset();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Error al guardar el pedido";
      setErrorMsg(msg);
    }
  };

  const safePedidos = pedidos || [];
  const today = new Date().toISOString().split("T")[0];
  const pedidosHoy = safePedidos.filter(p => p.created_at?.startsWith(today)).length;
  const ventasHoy = safePedidos
    .filter(p => p.created_at?.startsWith(today))
    .reduce((acc, p) => acc + (Number(p.total) || 0), 0);
  const pedidosPendientes = safePedidos.filter(p => p.estado === "Pendiente").length;

  const getStatusColor = (status: string) => {
    switch (status?.toLowerCase()) {
      case "entregado": return "bg-emerald-500/10 text-emerald-500 border-emerald-500/20";
      case "preparando": return "bg-blue-500/10 text-blue-500 border-blue-500/20";
      case "pendiente": return "bg-amber-500/10 text-amber-500 border-amber-500/20";
      default: return "bg-zinc-500/10 text-zinc-400 border-zinc-500/20";
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status?.toLowerCase()) {
      case "entregado": return <CheckCircle2 className="w-4 h-4 mr-1.5" />;
      case "preparando": return <Truck className="w-4 h-4 mr-1.5" />;
      default: return <Clock className="w-4 h-4 mr-1.5" />;
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 w-full">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-4">
        <div>
          <div className="flex items-center gap-3 flex-wrap">
            <h1 className="font-display text-3xl font-bold text-foreground">Dashboard PPOS</h1>
            <span className={`inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-full border ${
              isOnline
                ? "bg-emerald-500/10 text-emerald-500 border-emerald-500/20"
                : "bg-red-500/10 text-red-500 border-red-500/20"
            }`}>
              {isOnline ? <Wifi className="w-3 h-3" /> : <WifiOff className="w-3 h-3" />}
              {isOnline ? "En línea · Realtime" : "Sin conexión"}
            </span>
            {offlinePending > 0 && (
              <button
                onClick={async () => { await sync(); setOfflinePending(getPendingOfflineCount()); }}
                className="inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-full border bg-amber-500/10 text-amber-500 border-amber-500/20 hover:bg-amber-500/20 transition-colors"
              >
                <RefreshCw className="w-3 h-3" />
                {offlinePending} pedido{offlinePending > 1 ? "s" : ""} pendiente{offlinePending > 1 ? "s" : ""} — Sincronizar
              </button>
            )}
          </div>
          <p className="text-muted-foreground mt-1">Gestión de pedidos e ingresos diarios.</p>
        </div>

        <Dialog open={isDialogOpen} onOpenChange={(open) => { setIsDialogOpen(open); if (!open) { form.reset(); setErrorMsg(null); } }}>
          <DialogTrigger asChild>
            <button className="flex items-center gap-2 px-5 py-2.5 bg-primary text-white rounded-xl font-medium hover:bg-primary/90 transition-colors shadow-lg shadow-primary/20">
              <Plus className="w-5 h-5" />
              Nuevo Pedido
            </button>
          </DialogTrigger>

          <DialogContent className="bg-card border-border sm:max-w-[560px] max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="font-display text-xl text-foreground flex items-center gap-2">
                <PackagePlus className="w-5 h-5 text-primary" />
                Registrar Pedido
              </DialogTitle>
            </DialogHeader>

            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5 py-2">
                {/* Cliente */}
                <div className="bg-background/60 border border-border rounded-xl p-4 space-y-3">
                  <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Cliente</p>
                  <div className="grid grid-cols-2 gap-3">
                    <FormField control={form.control} name="cliente_nombre" render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-xs">Nombre</FormLabel>
                        <FormControl>
                          <Input placeholder="Juan Pérez" className="bg-card border-border" {...field} />
                        </FormControl>
                        <FormMessage className="text-xs" />
                      </FormItem>
                    )} />
                    <FormField control={form.control} name="cliente_telefono" render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-xs">Teléfono</FormLabel>
                        <FormControl>
                          <Input placeholder="2411234567" className="bg-card border-border" {...field} />
                        </FormControl>
                        <FormMessage className="text-xs" />
                      </FormItem>
                    )} />
                  </div>
                </div>

                {/* Items */}
                <div className="bg-background/60 border border-border rounded-xl p-4 space-y-3">
                  <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Productos</p>

                  {fields.map((field, index) => {
                    const subtotal = (Number(watchItems[index]?.cantidad) || 0) * (Number(watchItems[index]?.precio) || 0);
                    return (
                      <div key={field.id} className="grid grid-cols-[1fr_60px_80px_auto] gap-2 items-end">
                        <FormField control={form.control} name={`items.${index}.producto`} render={({ field }) => (
                          <FormItem>
                            {index === 0 && <FormLabel className="text-xs">Producto</FormLabel>}
                            <FormControl>
                              <Input placeholder="Ej. Ribeye kg" className="bg-card border-border text-sm" {...field} />
                            </FormControl>
                            <FormMessage className="text-xs" />
                          </FormItem>
                        )} />
                        <FormField control={form.control} name={`items.${index}.cantidad`} render={({ field }) => (
                          <FormItem>
                            {index === 0 && <FormLabel className="text-xs">Cant.</FormLabel>}
                            <FormControl>
                              <Input type="number" min={1} step={1} className="bg-card border-border text-sm text-center px-2" {...field} />
                            </FormControl>
                          </FormItem>
                        )} />
                        <FormField control={form.control} name={`items.${index}.precio`} render={({ field }) => (
                          <FormItem>
                            {index === 0 && <FormLabel className="text-xs">Precio $</FormLabel>}
                            <FormControl>
                              <Input type="number" min={0} step={0.01} className="bg-card border-border text-sm" {...field} />
                            </FormControl>
                          </FormItem>
                        )} />
                        <div className="flex flex-col items-end gap-1">
                          {index === 0 && <span className="text-xs text-transparent select-none">X</span>}
                          <div className="flex items-center gap-1">
                            <span className="text-xs text-muted-foreground whitespace-nowrap">${subtotal.toFixed(0)}</span>
                            {fields.length > 1 && (
                              <button type="button" onClick={() => remove(index)} className="p-1 text-muted-foreground hover:text-red-500 transition-colors">
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}

                  <button
                    type="button"
                    onClick={() => append({ producto: "", cantidad: 1, precio: 0 })}
                    className="w-full py-2 border border-dashed border-border rounded-lg text-xs text-muted-foreground hover:text-foreground hover:border-primary/50 transition-colors flex items-center justify-center gap-1 mt-1"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Agregar producto
                  </button>
                </div>

                {/* Total */}
                <div className="flex justify-between items-center bg-primary/10 border border-primary/20 rounded-xl px-4 py-3">
                  <span className="font-semibold text-foreground">Total del pedido</span>
                  <span className="text-2xl font-bold text-primary">${total.toFixed(2)}</span>
                </div>

                {errorMsg && (
                  <p className="text-sm text-red-500 bg-red-500/10 border border-red-500/20 rounded-lg px-3 py-2">
                    {errorMsg}
                  </p>
                )}

                <DialogFooter>
                  <button
                    type="submit"
                    disabled={crearPedido.isPending}
                    className="w-full bg-primary hover:bg-primary/90 text-white font-semibold py-3 rounded-xl transition-all disabled:opacity-50 text-base"
                  >
                    {crearPedido.isPending ? "Guardando..." : "Guardar Venta 🥩"}
                  </button>
                </DialogFooter>
              </form>
            </Form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
        {[
          { label: "Ventas de Hoy", value: `$${ventasHoy.toLocaleString("es-MX")}`, icon: TrendingUp, color: "text-primary", bg: "bg-primary/10", delay: 0 },
          { label: "Pedidos de Hoy", value: pedidosHoy, icon: ShoppingBag, color: "text-blue-500", bg: "bg-blue-500/10", delay: 0.1 },
          { label: "Pendientes", value: pedidosPendientes, icon: Clock, color: "text-amber-500", bg: "bg-amber-500/10", delay: 0.2 }
        ].map((stat) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: stat.delay }}
            className="bg-card border border-border p-6 rounded-2xl shadow-lg"
          >
            <div className="flex justify-between items-start">
              <div>
                <p className="text-muted-foreground text-sm font-medium mb-1">{stat.label}</p>
                <h3 className="text-3xl font-bold text-foreground">{stat.value}</h3>
              </div>
              <div className={`${stat.bg} p-3 rounded-xl`}>
                <stat.icon className={`w-6 h-6 ${stat.color}`} />
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Pedidos Table */}
      <div className="bg-card border border-border rounded-2xl shadow-xl overflow-hidden">
        <div className="px-6 py-5 border-b border-border bg-background/50">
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
                  <th className="px-6 py-4 font-semibold">Teléfono</th>
                  <th className="px-6 py-4 font-semibold">Fecha</th>
                  <th className="px-6 py-4 font-semibold">Total</th>
                  <th className="px-6 py-4 font-semibold">Estado</th>
                  <th className="px-6 py-4 font-semibold text-right">Acción</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {safePedidos.map((pedido) => (
                  <tr key={pedido.id} className="hover:bg-background/40 transition-colors">
                    <td className="px-6 py-4 font-medium text-foreground">
                      {pedido.clientes?.nombre ?? "—"}
                    </td>
                    <td className="px-6 py-4 text-muted-foreground">
                      {pedido.clientes?.telefono ?? "—"}
                    </td>
                    <td className="px-6 py-4 text-muted-foreground">
                      {pedido.created_at
                        ? format(new Date(pedido.created_at), "d MMM, h:mm a", { locale: es })
                        : "N/A"}
                    </td>
                    <td className="px-6 py-4 font-bold text-foreground">
                      ${Number(pedido.total).toLocaleString("es-MX", { minimumFractionDigits: 2 })}
                    </td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium border ${getStatusColor(pedido.estado ?? "")}`}>
                        {getStatusIcon(pedido.estado ?? "")}
                        {pedido.estado ?? "Pendiente"}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <button className="p-2 hover:bg-secondary rounded-lg text-muted-foreground transition-colors">
                            <MoreVertical className="w-4 h-4" />
                          </button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="w-44 border-border bg-card">
                          {["Pendiente", "Preparando", "Entregado"].map((estado) => (
                            <DropdownMenuItem
                              key={estado}
                              onClick={() => updateStatus.mutate({ id: pedido.id, estado })}
                              className={`cursor-pointer ${
                                estado === "Pendiente" ? "text-amber-500 focus:text-amber-500" :
                                estado === "Preparando" ? "text-blue-500 focus:text-blue-500" :
                                "text-emerald-500 focus:text-emerald-500"
                              }`}
                            >
                              Marcar {estado}
                            </DropdownMenuItem>
                          ))}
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
