import { useState } from "react";
import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { getProduct } from "@/lib/storefront.functions";
import { money, useCart } from "@/lib/store-ui";
import { ProductCard, ProductMedia, useStore } from "@/components/storefront";

export const Route = createFileRoute("/$slug/produto/$product")({
  loader: async ({ params }) => {
    const data = await getProduct({ data: { slug: params.slug, product: params.product } });
    if (!data) throw notFound();
    return data;
  },
  head: ({ loaderData }) => {
    if (!loaderData) {
      return { meta: [{ title: "Produto indisponível" }, { name: "robots", content: "noindex" }] };
    }
    const title = `${loaderData.product.title} — ${loaderData.tenant.name}`;
    const description =
      (loaderData.product.description ?? "").slice(0, 155) ||
      `Compre ${loaderData.product.title} na ${loaderData.tenant.name}.`;
    return {
      meta: [
        { title },
        { name: "description", content: description },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
        { property: "og:type", content: "product" },
        { name: "twitter:card", content: "summary_large_image" },
      ],
    };
  },
  errorComponent: () => (
    <p className="py-24 text-center text-sm text-foreground/55">Não foi possível carregar o produto.</p>
  ),
  notFoundComponent: () => <p className="py-24 text-center text-sm text-foreground/55">Produto não encontrado.</p>,
  component: ProductPage,
});

function ProductPage() {
  const { tenant, product, images, related } = Route.useLoaderData();
  const cart = useCart();
  const { openCart } = useStore();
  const gallery = images.length > 0 ? images : [{ url: product.image_url ?? "", alt: product.title }];
  const [active, setActive] = useState(0);
  const discount =
    product.compare_at_cents && product.compare_at_cents > product.price_cents
      ? Math.round((1 - product.price_cents / product.compare_at_cents) * 100)
      : null;

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6">
      <nav className="text-[10px] uppercase tracking-[0.18em] text-foreground/45">
        <Link to="/$slug" params={{ slug: tenant.slug }} className="hover:text-foreground">
          {tenant.name}
        </Link>
        <span className="px-2">/</span>
        <span>{product.title}</span>
      </nav>

      <div className="mt-8 grid gap-10 md:grid-cols-2">
        <div className="flex flex-col gap-3">
          <div className="aspect-square overflow-hidden bg-muted">
            <ProductMedia url={gallery[active]?.url || null} title={product.title} brand={tenant.name} />
          </div>
          {gallery.length > 1 ? (
            <div className="flex gap-3">
              {gallery.map((g, i) => (
                <button
                  key={g.url + i}
                  type="button"
                  aria-label={`Imagem ${i + 1}`}
                  onClick={() => setActive(i)}
                  className={`h-20 w-16 overflow-hidden border ${i === active ? "border-foreground" : "border-transparent"}`}
                >
                  <ProductMedia url={g.url} title={product.title} brand={tenant.name} />
                </button>
              ))}
            </div>
          ) : null}
        </div>

        <div className="flex flex-col gap-6 md:pt-6">
          <h1 className="font-heading text-2xl font-semibold uppercase leading-tight tracking-[0.12em] sm:text-3xl">
            {product.title}
          </h1>
          <div className="flex items-baseline gap-3">
            <span className="font-heading text-2xl font-semibold">{money(product.price_cents)}</span>
            {product.compare_at_cents ? (
              <span className="text-sm text-foreground/40 line-through">{money(product.compare_at_cents)}</span>
            ) : null}
            {discount ? (
              <span className="bg-foreground px-2 py-1 text-[10px] font-semibold uppercase tracking-[0.15em] text-background">
                -{discount}%
              </span>
            ) : null}
          </div>
          {product.description ? (
            <p className="whitespace-pre-line text-sm leading-relaxed text-foreground/60">{product.description}</p>
          ) : null}

          <button
            type="button"
            onClick={() => {
              cart.add({
                productId: product.id,
                slug: product.slug,
                title: product.title,
                priceCents: product.price_cents,
                image: product.image_url,
              });
              openCart();
            }}
            className="bg-foreground py-4 text-[11px] font-semibold uppercase tracking-[0.25em] text-background transition-opacity hover:opacity-85"
          >
            Adicionar à sacola
          </button>
          <Link
            to="/$slug/carrinho"
            params={{ slug: tenant.slug }}
            className="border border-foreground/15 py-4 text-center text-[11px] font-semibold uppercase tracking-[0.25em] transition-colors hover:bg-foreground hover:text-background"
          >
            Finalizar compra
          </Link>
        </div>
      </div>

      {related.length > 0 ? (
        <section className="mt-20">
          <h2 className="mb-8 text-center font-heading text-lg font-semibold uppercase tracking-[0.22em]">
            Você também pode gostar
          </h2>
          <div className="grid grid-cols-2 gap-x-5 gap-y-12 md:grid-cols-4">
            {related.map((p) => (
              <ProductCard key={p.id} tenantSlug={tenant.slug} brand={tenant.name} product={p} />
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}
