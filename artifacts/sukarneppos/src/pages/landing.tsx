import { motion } from "framer-motion";
import { ShieldCheck, Flame, MapPin, Clock, UtensilsCrossed } from "lucide-react";
import { useProductos } from "@/hooks/use-productos";

const fadeIn = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: "easeOut" } }
};

const stagger = {
  visible: { transition: { staggerChildren: 0.1 } }
};

export default function Landing() {
  const { data: productos, isLoading } = useProductos();

  return (
    <div className="flex flex-col">
      {/* Hero Section */}
      <section className="relative h-[85vh] min-h-[600px] flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0 z-0">
          <img 
            src={`${import.meta.env.BASE_URL}images/hero-meat.png`} 
            alt="Premium Cut Meat" 
            className="w-full h-full object-cover"
          />
          {/* Heavy dark gradient wash for readability */}
          <div className="absolute inset-0 bg-gradient-to-t from-background via-background/80 to-transparent"></div>
          <div className="absolute inset-0 bg-black/40"></div>
        </div>

        <div className="relative z-10 text-center px-4 max-w-4xl mx-auto mt-20">
          <motion.div initial="hidden" animate="visible" variants={stagger}>
            <motion.div variants={fadeIn} className="mb-6 inline-flex items-center gap-2 px-4 py-2 rounded-full bg-black/50 border border-white/10 backdrop-blur-md">
              <Flame className="w-4 h-4 text-primary" />
              <span className="text-sm font-medium tracking-wide text-white/90">LA MEJOR CARNICERÍA DE TLAXCO</span>
            </motion.div>
            
            <motion.h1 variants={fadeIn} className="font-display text-5xl md:text-7xl lg:text-8xl font-bold text-white mb-6 drop-shadow-2xl">
              Calidad que se <span className="text-primary italic">Siente</span>
            </motion.h1>
            
            <motion.p variants={fadeIn} className="text-lg md:text-2xl text-white/80 mb-10 max-w-2xl mx-auto font-light leading-relaxed">
              Cortes premium seleccionados con pasión. Sabor auténtico para los paladares más exigentes.
            </motion.p>
            
            <motion.div variants={fadeIn} className="flex flex-col sm:flex-row gap-4 justify-center items-center">
              <a 
                href="https://wa.me/52TUWHATSAPP" 
                target="_blank" 
                rel="noreferrer"
                className="w-full sm:w-auto px-8 py-4 rounded-xl font-semibold bg-primary text-primary-foreground hover:bg-primary/90 shadow-[0_0_40px_-10px_rgba(255,25,25,0.5)] hover:shadow-[0_0_60px_-15px_rgba(255,25,25,0.7)] transition-all duration-300 hover:-translate-y-1"
              >
                Ordena por WhatsApp
              </a>
              <a 
                href="#ubicacion" 
                className="w-full sm:w-auto px-8 py-4 rounded-xl font-semibold bg-white/10 text-white hover:bg-white/20 backdrop-blur-md border border-white/10 transition-all duration-300"
              >
                Visítanos Hoy
              </a>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* About / Benefits */}
      <section className="py-24 bg-card relative z-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div 
            initial="hidden" whileInView="visible" viewport={{ once: true, margin: "-100px" }} variants={stagger}
            className="text-center mb-16"
          >
            <h2 className="font-display text-3xl md:text-5xl font-bold mb-4">¿Por Qué Elegirnos?</h2>
            <p className="text-muted-foreground text-lg max-w-2xl mx-auto">No solo compras carne, vives el sabor auténtico con la mejor calidad del mercado local.</p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              { icon: ShieldCheck, title: "Calidad Garantizada", desc: "Carnes frescas, seleccionadas rigurosamente día a día." },
              { icon: Flame, title: "Cortes Premium", desc: "Especialistas en asados. Te damos los mejores consejos de sabor." },
              { icon: Clock, title: "Servicio Rápido", desc: "Pide por WhatsApp y recoge sin filas, o te lo llevamos." }
            ].map((feature, i) => (
              <motion.div 
                key={i}
                initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeIn}
                className="bg-background border border-border p-8 rounded-2xl hover:border-primary/50 transition-colors group"
              >
                <div className="w-14 h-14 bg-primary/10 rounded-xl flex items-center justify-center mb-6 group-hover:scale-110 group-hover:bg-primary transition-all duration-300">
                  <feature.icon className="w-7 h-7 text-primary group-hover:text-primary-foreground" />
                </div>
                <h3 className="text-xl font-bold mb-3">{feature.title}</h3>
                <p className="text-muted-foreground leading-relaxed">{feature.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Products Showcase */}
      <section className="py-24 bg-background border-t border-border relative">
        {/* Subtle background glow */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-3xl h-[600px] bg-primary/5 blur-[120px] rounded-full pointer-events-none"></div>
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="flex flex-col md:flex-row justify-between items-end mb-16 gap-6">
            <div>
              <h2 className="font-display text-4xl md:text-5xl font-bold mb-4">Cortes Estrella</h2>
              <p className="text-muted-foreground text-lg">Lo más pedido de nuestra vitrina a tu asador.</p>
            </div>
            <a 
              href="https://wa.me/52TUWHATSAPP" 
              target="_blank" rel="noreferrer"
              className="px-6 py-3 rounded-xl font-semibold bg-secondary text-secondary-foreground hover:bg-secondary/80 transition-colors border border-border"
            >
              Ver Catálogo Completo
            </a>
          </div>

          {isLoading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {[1, 2, 3, 4].map(i => (
                <div key={i} className="h-80 bg-card rounded-2xl animate-pulse border border-border"></div>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {productos?.slice(0, 4).map((producto, i) => (
                <motion.div 
                  key={producto.id}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.1 }}
                  className="bg-card border border-border rounded-2xl overflow-hidden hover:border-primary/40 hover:shadow-[0_8px_30px_rgba(220,38,38,0.1)] transition-all duration-300 group flex flex-col"
                >
                  <div className="h-48 bg-secondary/50 relative overflow-hidden flex items-center justify-center">
                    {/* Placeholder for actual product images, using abstract gradient for premium feel */}
                    <div className="absolute inset-0 bg-gradient-to-br from-zinc-800 to-zinc-950 group-hover:scale-105 transition-transform duration-500"></div>
                    <UtensilsCrossed className="w-16 h-16 text-zinc-700 relative z-10 opacity-50" />
                    {producto.categoria && (
                      <span className="absolute top-4 left-4 bg-background/90 backdrop-blur text-xs font-semibold px-3 py-1 rounded-full z-20 text-primary">
                        {producto.categoria}
                      </span>
                    )}
                  </div>
                  <div className="p-6 flex-1 flex flex-col">
                    <h3 className="text-xl font-bold mb-2 font-display">{producto.nombre}</h3>
                    <p className="text-sm text-muted-foreground line-clamp-2 mb-4 flex-1">
                      {producto.descripcion || "Corte de primera calidad, frescura garantizada."}
                    </p>
                    <div className="flex items-center justify-between mt-auto pt-4 border-t border-border/50">
                      <span className="text-xl font-bold text-foreground">${producto.precio}</span>
                      <a 
                        href={`https://wa.me/52TUWHATSAPP?text=Hola, me interesa pedir: ${producto.nombre}`}
                        target="_blank" rel="noreferrer"
                        className="text-sm font-semibold text-primary hover:text-primary/80 transition-colors"
                      >
                        Pedir →
                      </a>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Location / CTA */}
      <section id="ubicacion" className="py-24 bg-zinc-950 relative overflow-hidden border-t border-zinc-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="bg-card border border-border rounded-3xl p-8 md:p-16 flex flex-col lg:flex-row items-center gap-12 shadow-2xl">
            <div className="flex-1 text-center lg:text-left">
              <h2 className="font-display text-4xl font-bold mb-6">El sabor te está esperando</h2>
              <p className="text-muted-foreground text-lg mb-8 max-w-xl mx-auto lg:mx-0">
                Visítanos en nuestra sucursal y descubre por qué somos la carnicería preferida de Tlaxco.
              </p>
              
              <div className="flex flex-col gap-4 mb-8">
                <div className="flex items-center gap-4 justify-center lg:justify-start text-foreground">
                  <div className="bg-primary/20 p-3 rounded-full"><MapPin className="text-primary w-6 h-6" /></div>
                  <span className="text-lg font-medium">Gustavo Díaz Ordaz #48, Tlaxco</span>
                </div>
                <div className="flex items-center gap-4 justify-center lg:justify-start text-foreground">
                  <div className="bg-primary/20 p-3 rounded-full"><Clock className="text-primary w-6 h-6" /></div>
                  <span className="text-lg font-medium">Lun - Sáb: 8:00 AM - 6:00 PM</span>
                </div>
              </div>

              <a 
                href="https://wa.me/52TUWHATSAPP" 
                target="_blank" 
                rel="noreferrer"
                className="inline-flex items-center gap-2 px-8 py-4 rounded-xl font-semibold bg-white text-black hover:bg-zinc-200 transition-colors"
              >
                Hacer Pedido Ahora
              </a>
            </div>
            
            <div className="flex-1 w-full lg:w-auto">
              {/* Decorative Map / Store Placeholder */}
              <div className="aspect-video w-full rounded-2xl overflow-hidden bg-zinc-900 border border-zinc-800 relative group">
                 {/* This would be an iframe or map image in production */}
                 <div className="absolute inset-0 bg-[url('https://pixabay.com/get/ge14970228e990415406ce06d177e760632137500d5203d5d8eb2d9b13ca0c571482606df6f0a6068ed399eb8da9ce1dbdf810a9da1353939b834c0f144f477e3_1280.jpg')] bg-cover bg-center opacity-40 group-hover:opacity-60 transition-opacity duration-700"></div>
                 <div className="absolute inset-0 flex items-center justify-center">
                    <div className="bg-background/90 backdrop-blur-md p-4 rounded-full border border-border shadow-xl">
                      <MapPin className="w-8 h-8 text-primary" />
                    </div>
                 </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
