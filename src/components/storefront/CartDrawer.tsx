import { Link } from "@tanstack/react-router";
import { Minus, Plus, X } from "lucide-react";
import { money, useCart } from "@/lib/store-ui";
import { useStore } from "./store-context";
import { ProductMedia } from "./ProductCard";

export function CartDrawer({ tenantSlug, brand }: { tenantSlug: string; brand: string }) {
  const cart = useCart();
  const { cartOpen, closeCart } = useStore();
  if (!cartOpen) return null;

  return (
    <div className="fixed inset-0 z-50">
      <button type="button" aria-label="Fechar sacola" className="absolute inset-0 bg-foreground/40" onClick={closeCart} />
      <aside
        className="absolute inset-y-0 right-0 flex w-full max-w-md flex-col bg-background shadow-2xl"
        role="dialog"
        aria-label="Sacola"
      >
        <header className="flex items-center justify-between border-b border-foreground/10 px-6 py-5">
          <h2 className="font-heading text-[12px] font-semibold uppercase tracking-[0.25em]">
            Sacola ({cart.count})
          </h2>
          <button type="button" aria-label="Fechar" onClick={closeCart}>
            <X className="h-5 w-5" strokeWidth={1.4} />
          </button>
        </header>

        <div className="flex-1 overflow-y-auto px-6 py-5">
          {cart.lines.length === 0 ? (
            <p className="mt-10 text-center text-sm text-foreground/55">Sua sacola está vazia.</p>
          ) : (
            <ul className="space-y-5">
              {cart.lines.map((l) => (
                <li key={l.productId} className="flex gap-4">
                  <div className="h-24 w-20 shrink-0 overflow-hidden bg-muted">
                    <ProductMedia url={l.image} title={l.title} brand={brand} />
                  </div>
                  <div className="flex flex-1 flex-col">
                    <p className="text-sm leading-snug">{l.title}</p>
                    <p className="mt-1 font-heading text-sm font-semibold">{money(l.priceCents * l.quantity)}</p>
                    <div className="mt-auto flex items-center gap-3">
                      <div className="flex items-center border border-foreground/15">
                        <button
                          type="button"
                          aria-label="Diminuir"
                          className="px-2 py-1"
                          onClick={() => cart.setQty(l.productId, l.quantity - 1)}
                        >
                          <Minus className="h-3 w-3" />
                        </button>
                        <span className="min-w-6 text-center text-xs">{l.quantity}</span>
                        <button
                          type="button"
                          aria-label="Aumentar"
                          className="px-2 py-1"
                          onClick={() => cart.setQty(l.productId, l.quantity + 1)}
                        >
                          <Plus className="h-3 w-3" />
                        </button>
                      </div>
                      <button
                        type="button"
                        className="text-[10px] uppercase tracking-[0.18em] text-foreground/45 hover:text-foreground"
                        onClick={() => cart.remove(l.productId)}
                      >
                        Remover
                      </button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        <footer className="border-t border-foreground/10 px-6 py-5">
          <div className="flex items-center justify-between text-sm">
            <span className="uppercase tracking-[0.2em] text-foreground/60">Subtotal</span>
            <span className="font-heading text-base font-semibold">{money(cart.total)}</span>
          </div>
          <Link
            to="/$slug/carrinho"
            params={{ slug: tenantSlug }}
            onClick={closeCart}
            className="mt-4 block bg-foreground py-3.5 text-center text-[11px] font-semibold uppercase tracking-[0.25em] text-background transition-opacity hover:opacity-85"
          >
            Finalizar compra
          </Link>
        </footer>
      </aside>
    </div>
  );
}
