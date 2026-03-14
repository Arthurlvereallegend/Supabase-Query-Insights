import { ReactNode } from "react";
import { Link, useLocation } from "wouter";
import { Settings, MessageCircle, Menu, X, UtensilsCrossed } from "lucide-react";
import { useState, useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";

function BetaBanner() {
  return (
    <div className="bg-amber-500/10 border-b border-amber-500/20 text-amber-500 py-2.5 px-4 text-center text-sm font-medium sticky top-0 z-50 flex items-center justify-center gap-2 backdrop-blur-sm">
      <Settings className="w-4 h-4 animate-[spin_4s_linear_infinite]" />
      <span>
        PPOS v1.0 | Entorno de Validación — <a href="https://wa.me/528182604321" target="_blank" rel="noreferrer" className="underline hover:text-amber-400 transition-colors">Reporta incidencias a tu supervisor</a>
      </span>
    </div>
  );
}

function Navbar() {
  const [location] = useLocation();
  const [isOpen, setIsOpen] = useState(false);

  const links = [
    { href: "/", label: "Inicio" },
    { href: "/dashboard", label: "Dashboard PPOS" },
    { href: "/inventario", label: "Inventario" }
  ];

  // Close mobile menu on navigation
  useEffect(() => {
    setIsOpen(false);
  }, [location]);

  return (
    <nav className="sticky top-[41px] z-40 bg-background/80 backdrop-blur-md border-b border-border">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-20">
          <Link href="/" className="flex items-center gap-3 group">
            <div className="bg-primary/10 p-2.5 rounded-xl group-hover:bg-primary/20 transition-colors">
              <UtensilsCrossed className="w-7 h-7 text-primary" />
            </div>
            <div>
              <h1 className="font-display font-bold text-2xl tracking-tight text-foreground leading-none">
                SuKarNeppo'S
              </h1>
              <p className="text-[10px] text-muted-foreground uppercase tracking-widest font-semibold mt-1">Premium Meats</p>
            </div>
          </Link>

          {/* Desktop Nav */}
          <div className="hidden md:flex gap-8">
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={`text-sm font-medium transition-all duration-200 hover:text-primary ${
                  location === link.href ? "text-primary" : "text-muted-foreground"
                }`}
              >
                {link.label}
              </Link>
            ))}
          </div>

          {/* Mobile Menu Button */}
          <button 
            className="md:hidden p-2 text-muted-foreground hover:text-foreground"
            onClick={() => setIsOpen(!isOpen)}
          >
            {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Nav */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden border-t border-border bg-card overflow-hidden"
          >
            <div className="px-4 pt-2 pb-6 flex flex-col gap-4">
              {links.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`block px-4 py-3 rounded-lg text-base font-medium transition-colors ${
                    location === link.href 
                      ? "bg-primary/10 text-primary" 
                      : "text-muted-foreground hover:bg-secondary hover:text-foreground"
                  }`}
                >
                  {link.label}
                </Link>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
}

function FloatingWhatsApp() {
  return (
    <a
      href="https://wa.me/528182604321"
      target="_blank"
      rel="noreferrer"
      className="fixed bottom-6 right-6 z-50 bg-[#25D366] text-white p-4 rounded-full shadow-[0_8px_30px_rgba(37,211,102,0.4)] hover:scale-110 hover:shadow-[0_12px_40px_rgba(37,211,102,0.6)] transition-all duration-300 active:scale-95 group"
    >
      <MessageCircle className="w-7 h-7" />
      <span className="absolute right-full mr-4 top-1/2 -translate-y-1/2 bg-card text-foreground px-4 py-2 rounded-xl text-sm font-semibold opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap border border-border shadow-lg pointer-events-none">
        ¿Te ayudamos?
      </span>
    </a>
  );
}

function Footer() {
  return (
    <footer className="bg-card border-t border-border mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-center md:text-left">
          <div>
            <div className="flex items-center gap-2 justify-center md:justify-start mb-4">
              <UtensilsCrossed className="w-6 h-6 text-primary" />
              <h2 className="font-display font-bold text-xl">SuKarNeppo'S</h2>
            </div>
            <p className="text-muted-foreground text-sm leading-relaxed max-w-xs mx-auto md:mx-0">
              Cortes premium seleccionados con pasión y dedicación para llevar lo mejor a tu mesa.
            </p>
          </div>
          <div>
            <h3 className="font-semibold text-foreground mb-4">Contacto</h3>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li>Gustavo Díaz Ordaz #48</li>
              <li>Tlaxco, Tlaxcala, México</li>
              <li><a href="https://wa.me/528182604321" target="_blank" rel="noreferrer" className="hover:text-primary transition-colors">+52 818 260 43 21</a></li>
            </ul>
          </div>
          <div>
            <h3 className="font-semibold text-foreground mb-4">Horarios</h3>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li>Lunes - Sábado: 8:00 AM - 6:00 PM</li>
              <li>Domingo: 8:00 AM - 3:00 PM</li>
            </ul>
          </div>
        </div>
        <div className="border-t border-border mt-12 pt-8 text-center text-xs text-muted-foreground">
          &copy; {new Date().getFullYear()} SuKarNeppo'S. Todos los derechos reservados.
        </div>
      </div>
    </footer>
  );
}

export function Layout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen flex flex-col font-sans bg-background text-foreground selection:bg-primary/30">
      <BetaBanner />
      <Navbar />
      <main className="flex-1 flex flex-col">
        {children}
      </main>
      <Footer />
      <FloatingWhatsApp />
    </div>
  );
}
