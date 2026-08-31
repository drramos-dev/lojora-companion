import { Link } from "@tanstack/react-router";
import { money, useCart, type CartLine } from "@/lib/store-ui";
import { ShoppingBag } from "lucide-react";

export type ProductCardData = {
  id: string;
  slug: string;
  title: string;
  price_cents: number;
  compare_at_cents?: number | null;
  image_url?: string | null | undefined;
};

export function ProductThumb({
  url,
  title,
  className = "",
}: {
  url?: string | null | undefined;
  title: string;
  className?: string | undefined;
}) {
  if (url) {
    return <img src={url} alt={title} loading="lazy" className={`h-full w-full object-cover ${className}`} />;
  }
  return (
    <div className={`flex h-full w-full items-center justify-center bg-muted ${className}`}>
      <span className="px-3 text-center text-xs uppercase tracking-widest text-muted-foreground">{title}</span>
    </div>
  );
}

export function ProductCard({ tenantSlug, product }: { tenantSlug: string; product: ProductCardData }) {
  const cart = useCart();
  const line: Omit<CartLine, "quantity"> = {
    productId: product.id,
    slug: product.slug,
    title: product.title,
    priceCents: product.price_cents,
    image: product.image_url ?? null,
  };
  return (
    <article className="group flex flex-col overflow-hidden rounded-[var(--radius)] border border-border bg-card">
      <Link
        to="/loja/$slug/produto/$product"
        params={{ slug: tenantSlug, product: product.slug }}
        className="aspect-square overflow-hidden"
      >
        <ProductThumb url={product.image_url} title={product.title} className="transition-transform duration-500 group-hover:scale-105" />
      </Link>
      <div className="flex flex-1 flex-col gap-2 p-4">
        <Link
          to="/loja/$slug/produto/$product"
          params={{ slug: tenantSlug, product: product.slug }}
          className="text-sm font-medium leading-snug hover:underline"
        >
          {product.title}
        </Link>
        <div className="mt-auto flex items-baseline gap-2">
          <span className="text-base font-semibold">{money(product.price_cents)}</span>
          {product.compare_at_cents ? (
            <span className="text-xs text-muted-foreground line-through">{money(product.compare_at_cents)}</span>
          ) : null}
        </div>
        <button
          type="button"
          onClick={() => cart.add(line)}
          className="mt-2 inline-flex items-center justify-center gap-2 rounded-[var(--radius)] bg-primary px-3 py-2 text-xs font-semibold uppercase tracking-wide text-primary-foreground transition-opacity hover:opacity-90"
        >
          <ShoppingBag className="h-4 w-4" /> Adicionar
        </button>
      </div>
    </article>
  );
}
