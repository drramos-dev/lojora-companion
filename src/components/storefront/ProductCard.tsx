import { Link } from "@tanstack/react-router";
import { money, useCart, type CartLine } from "@/lib/store-ui";
import { useStore } from "./store-context";
import type { StoreProduct } from "./types";

export function ProductMedia({
  url,
  title,
  brand,
  className = "",
}: {
  url?: string | null | undefined;
  title: string;
  brand: string;
  className?: string;
}) {
  if (url) {
    return (
      <img
        src={url}
        alt={title}
        loading="lazy"
        width={800}
        height={800}
        className={`h-full w-full object-cover ${className}`}
      />
    );
  }
  return (
    <div
      className={`flex h-full w-full flex-col items-center justify-center gap-3 bg-[linear-gradient(150deg,#fafafa_0%,#f1f1f0_55%,#e8e8e6_100%)] ${className}`}
      role="img"
      aria-label={`${title} — foto em breve`}
    >
      <span className="font-heading text-3xl tracking-[0.35em] text-foreground/25">
        {brand.trim().charAt(0).toUpperCase()}
      </span>
      <span className="px-6 text-center text-[10px] uppercase tracking-[0.3em] text-foreground/35">
        Foto em breve
      </span>
    </div>
  );
}

export function ProductCard({
  tenantSlug,
  brand,
  product,
}: {
  tenantSlug: string;
  brand: string;
  product: StoreProduct;
}) {
  const cart = useCart();
  const { openCart } = useStore();
  const line: Omit<CartLine, "quantity"> = {
    productId: product.id,
    slug: product.slug,
    title: product.title,
    priceCents: product.price_cents,
    image: product.image_url ?? null,
  };
  const discount =
    product.compare_at_cents && product.compare_at_cents > product.price_cents
      ? Math.round((1 - product.price_cents / product.compare_at_cents) * 100)
      : null;

  return (
    <article className="group relative flex flex-col">
      <Link
        to="/$slug/produto/$product"
        params={{ slug: tenantSlug, product: product.slug }}
        className="relative block aspect-square overflow-hidden bg-muted"
      >
        <ProductMedia
          url={product.image_url}
          title={product.title}
          brand={brand}
          className="transition-transform duration-700 ease-out group-hover:scale-[1.04]"
        />
        {discount ? (
          <span className="absolute left-3 top-3 bg-foreground px-2 py-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-background">
            -{discount}%
          </span>
        ) : null}
      </Link>

      <div className="flex flex-1 flex-col gap-1 pt-4">
        <Link
          to="/$slug/produto/$product"
          params={{ slug: tenantSlug, product: product.slug }}
          className="text-sm leading-snug text-foreground/90 transition-opacity hover:opacity-60"
        >
          {product.title}
        </Link>
        <div className="mt-1 flex items-baseline gap-2">
          <span className="font-heading text-sm font-semibold tracking-wide">{money(product.price_cents)}</span>
          {product.compare_at_cents ? (
            <span className="text-xs text-foreground/40 line-through">{money(product.compare_at_cents)}</span>
          ) : null}
        </div>
        <button
          type="button"
          onClick={() => {
            cart.add(line);
            openCart();
          }}
          className="mt-3 w-full border border-foreground/15 bg-transparent py-2.5 text-[11px] font-semibold uppercase tracking-[0.22em] text-foreground transition-colors duration-300 hover:bg-foreground hover:text-background"
        >
          Adicionar
        </button>
      </div>
    </article>
  );
}
