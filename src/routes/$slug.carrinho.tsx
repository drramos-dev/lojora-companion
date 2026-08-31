import { useState } from "react";
import { createFileRoute, getRouteApi, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { money, useCart } from "@/lib/store-ui";
import { placeOrder } from "@/lib/storefront.functions";
import { ProductMedia, type StorefrontData } from "@/components/storefront";

const storeApi = getRouteApi("/$slug");

export const Route = createFileRoute("/$slug/carrinho")({
  head: () => ({
    meta: [
      { name: "description", content: "Revise os itens da sua sacola e finalize o pedido." },
      { property: "og:description", content: "Revise sua sacola e finalize o pedido." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: CartPage,
});

function CartPage() {
  const { slug } = Route.useParams();
  const store = storeApi.useLoaderData() as unknown as StorefrontData;
  const brand = store.tenant.name;
  const cart = useCart();
  const submit = useServerFn(placeOrder);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<{ number: string; total_cents: number } | null>(null);

  async function checkout(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await submit({
        data: {
          slug,
          name,
          email,
          items: cart.lines.map((l) => ({ productId: l.productId, quantity: l.quantity })),
        },
      });
      setDone(res);
      cart.clear();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Não foi possível finalizar o pedido.");
    } finally {
      setLoading(false);
    }
  }

  if (done) {
    return (
      <div className="mx-auto max-w-md px-4 py-24 text-center">
        <h1 className="font-heading text-2xl font-semibold uppercase tracking-[0.18em]">Pedido confirmado</h1>
        <p className="mt-4 text-sm text-foreground/60">
          Número <strong>{done.number}</strong> · Total {money(done.total_cents)}
        </p>
        <Link
          to="/$slug"
          params={{ slug }}
          className="mt-8 inline-block border border-foreground/15 px-8 py-3 text-[11px] font-semibold uppercase tracking-[0.22em] hover:bg-foreground hover:text-background"
        >
          Continuar comprando
        </Link>
      </div>
    );
  }

  if (cart.lines.length === 0) {
    return (
      <div className="mx-auto max-w-md px-4 py-24 text-center">
        <h1 className="font-heading text-xl font-semibold uppercase tracking-[0.2em]">Sua sacola está vazia</h1>
        <Link
          to="/$slug"
          params={{ slug }}
          className="mt-8 inline-block bg-foreground px-8 py-3 text-[11px] font-semibold uppercase tracking-[0.22em] text-background hover:opacity-85"
        >
          Ver produtos
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-12 sm:px-6">
      <h1 className="font-heading text-2xl font-semibold uppercase tracking-[0.18em]">Sacola</h1>

      <div className="mt-10 grid gap-12 lg:grid-cols-[1.4fr_1fr]">
        <ul className="space-y-6">
          {cart.lines.map((l) => (
            <li key={l.productId} className="flex gap-5 border-b border-foreground/10 pb-6">
              <div className="h-28 w-24 shrink-0 overflow-hidden bg-muted">
                <ProductMedia url={l.image} title={l.title} brand={brand} />
              </div>
              <div className="flex flex-1 flex-col">
                <p className="text-sm">{l.title}</p>
                <p className="mt-1 font-heading text-sm font-semibold">{money(l.priceCents * l.quantity)}</p>
                <div className="mt-auto flex items-center gap-4">
                  <div className="flex items-center border border-foreground/15">
                    <button type="button" className="px-3 py-1" onClick={() => cart.setQty(l.productId, l.quantity - 1)}>
                      −
                    </button>
                    <span className="min-w-7 text-center text-xs">{l.quantity}</span>
                    <button type="button" className="px-3 py-1" onClick={() => cart.setQty(l.productId, l.quantity + 1)}>
                      +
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

        <form onSubmit={checkout} className="h-fit border border-foreground/10 bg-muted/30 p-6">
          <h2 className="font-heading text-[11px] font-semibold uppercase tracking-[0.22em]">Finalizar pedido</h2>
          <div className="mt-5 space-y-3">
            <input
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Seu nome"
              aria-label="Seu nome"
              className="h-11 w-full border border-foreground/15 bg-background px-3 text-sm outline-none focus:border-foreground"
            />
            <input
              required
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="seu@email.com"
              aria-label="Seu e-mail"
              className="h-11 w-full border border-foreground/15 bg-background px-3 text-sm outline-none focus:border-foreground"
            />
          </div>
          <div className="mt-6 flex items-center justify-between text-sm">
            <span className="uppercase tracking-[0.18em] text-foreground/60">Total</span>
            <span className="font-heading text-base font-semibold">{money(cart.total)}</span>
          </div>
          {error ? <p className="mt-3 text-xs text-destructive">{error}</p> : null}
          <button
            type="submit"
            disabled={loading}
            className="mt-5 w-full bg-foreground py-3.5 text-[11px] font-semibold uppercase tracking-[0.25em] text-background transition-opacity hover:opacity-85 disabled:opacity-50"
          >
            {loading ? "Enviando..." : "Confirmar pedido"}
          </button>
        </form>
      </div>
    </div>
  );
}
