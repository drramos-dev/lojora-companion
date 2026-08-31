import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { money, useCart } from "@/lib/store-ui";
import { placeOrder } from "@/lib/storefront.functions";
import { ProductThumb } from "@/components/storefront/parts";

export const Route = createFileRoute("/loja/$slug/carrinho")({
  head: ({ params }) => ({
    meta: [
      { title: `Sacola — ${params.slug}` },
      { name: "description", content: `Revise os itens da sua sacola na loja ${params.slug} e finalize o pedido.` },
      { property: "og:title", content: `Sacola — ${params.slug}` },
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
      <div className="mx-auto max-w-md py-24 text-center">
        <h1 className="text-2xl font-semibold">Pedido confirmado</h1>
        <p className="mt-3 text-sm text-muted-foreground">
          Número <strong>{done.number}</strong> — total {money(done.total_cents)}. Enviamos os detalhes para {email}.
        </p>
        <Link to="/loja/$slug" params={{ slug }} className="mt-8 inline-block rounded-[var(--radius)] bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground">
          Continuar comprando
        </Link>
      </div>
    );
  }

  return (
    <div className="grid gap-10 py-10 md:grid-cols-[1fr_360px]">
      <section className="space-y-4">
        <h1 className="text-2xl font-semibold">Sua sacola</h1>
        {cart.lines.length === 0 ? (
          <p className="text-sm text-muted-foreground">Sua sacola está vazia.</p>
        ) : (
          cart.lines.map((l) => (
            <div key={l.productId} className="flex gap-4 rounded-[var(--radius)] border border-border p-3">
              <div className="h-20 w-20 shrink-0 overflow-hidden rounded">
                <ProductThumb url={l.image} title={l.title} />
              </div>
              <div className="flex-1">
                <p className="text-sm font-medium">{l.title}</p>
                <p className="text-sm text-muted-foreground">{money(l.priceCents)}</p>
                <div className="mt-2 flex items-center gap-2">
                  <button type="button" onClick={() => cart.setQty(l.productId, l.quantity - 1)} className="h-7 w-7 rounded border border-border">
                    −
                  </button>
                  <span className="w-8 text-center text-sm">{l.quantity}</span>
                  <button type="button" onClick={() => cart.setQty(l.productId, l.quantity + 1)} className="h-7 w-7 rounded border border-border">
                    +
                  </button>
                  <button type="button" onClick={() => cart.remove(l.productId)} className="ml-3 text-xs text-muted-foreground underline">
                    remover
                  </button>
                </div>
              </div>
              <div className="text-sm font-semibold">{money(l.priceCents * l.quantity)}</div>
            </div>
          ))
        )}
      </section>

      <aside className="h-fit rounded-[var(--radius)] border border-border p-5">
        <div className="flex items-center justify-between text-sm">
          <span>Total</span>
          <strong className="text-lg">{money(cart.total)}</strong>
        </div>
        <form onSubmit={checkout} className="mt-5 space-y-3">
          <input
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Seu nome"
            className="w-full rounded-[var(--radius)] border border-input bg-background px-3 py-2 text-sm"
          />
          <input
            required
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Seu e-mail"
            className="w-full rounded-[var(--radius)] border border-input bg-background px-3 py-2 text-sm"
          />
          {error ? <p className="text-xs text-destructive">{error}</p> : null}
          <button
            type="submit"
            disabled={loading || cart.lines.length === 0}
            className="w-full rounded-[var(--radius)] bg-primary px-4 py-3 text-sm font-semibold uppercase tracking-wide text-primary-foreground disabled:opacity-50"
          >
            {loading ? "Enviando..." : "Finalizar pedido"}
          </button>
        </form>
      </aside>
    </div>
  );
}
