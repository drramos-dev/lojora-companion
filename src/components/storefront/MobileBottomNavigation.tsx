import { Link } from "@tanstack/react-router";
import { Home, LayoutGrid, Search, ShoppingBag } from "lucide-react";
import { useCart } from "@/lib/store-ui";
import { useStore } from "./store-context";

export function MobileBottomNavigation({ tenantSlug }: { tenantSlug: string }) {
  const cart = useCart();
  const { openCart, toggleSearch } = useStore();

  const item = "flex flex-1 flex-col items-center gap-1 py-2.5 text-[9px] uppercase tracking-[0.14em] text-foreground/70";

  return (
    <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-foreground/10 bg-background/95 backdrop-blur md:hidden">
      <div className="flex">
        <Link to="/$slug" params={{ slug: tenantSlug }} className={item}>
          <Home className="h-4 w-4" strokeWidth={1.4} />
          Início
        </Link>
        <button type="button" onClick={toggleSearch} className={item}>
          <Search className="h-4 w-4" strokeWidth={1.4} />
          Buscar
        </button>
        <a href="#categorias" className={item}>
          <LayoutGrid className="h-4 w-4" strokeWidth={1.4} />
          Categorias
        </a>
        <button type="button" onClick={openCart} className={`${item} relative`}>
          <ShoppingBag className="h-4 w-4" strokeWidth={1.4} />
          Sacola
          {cart.count > 0 ? (
            <span className="absolute right-[22%] top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-foreground px-1 text-[9px] font-bold text-background">
              {cart.count}
            </span>
          ) : null}
        </button>
      </div>
    </nav>
  );
}
