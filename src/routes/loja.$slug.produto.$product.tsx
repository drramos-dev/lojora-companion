import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { getProduct } from "@/lib/storefront.functions";
import { money, useCart } from "@/lib/store-ui";
import { ProductCard, ProductThumb } from "@/components/storefront/parts";

export const Route = createFileRoute("/loja/$slug/produto/$product")({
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
    const description = (loaderData.product.description ?? "").slice(0, 155) || `Compre ${loaderData.product.title} na ${loaderData.tenant.name}.`;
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
  errorComponent: () => <p className="py-24 text-center text-sm text-muted-foreground">Não foi possível carregar o produto.</p>,
  notFoundComponent: () => <p className="py-24 text-center text-sm text-muted-foreground">Produto não encontrado.</p>,
  component: ProductPage,
});

function ProductPage() {
  const { tenant, product, images, related } = Route.useLoaderData();
  const cart = useCart();
  const gallery = images.length > 0 ? images : [{ url: product.image_url ?? "", alt: product.title }];

  return (
    <div className="space-y-16 py-8">
      <nav className="text-xs text-muted-foreground">
        <Link to="/loja/$slug" params={{ slug: tenant.slug }} className="hover:underline">
          {tenant.name}
        </Link>
        <span className="px-2">/</span>
        <span>{product.title}</span>
      </nav>

      <div className="grid gap-10 md:grid-cols-2">
        <div className="aspect-square overflow-hidden rounded-[var(--radius)] border border-border">
          <ProductThumb url={gallery[0]?.url || null} title={product.title} />
        </div>
        <div className="space-y-6">
          <h1 className="text-2xl font-semibold sm:text-3xl">{product.title}</h1>
          <div className="flex items-baseline gap-3">
            <span className="text-2xl font-semibold">{money(product.price_cents)}</span>
            {product.compare_at_cents ? (
              <span className="text-sm text-muted-foreground line-through">{money(product.compare_at_cents)}</span>
            ) : null}
          </div>
          <p className="whitespace-pre-line text-sm leading-relaxed text-muted-foreground">{product.description}</p>
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() =>
                cart.add({
                  productId: product.id,
                  slug: product.slug,
                  title: product.title,
                  priceCents: product.price_cents,
                  image: product.image_url,
                })
              }
              className="rounded-[var(--radius)] bg-primary px-6 py-3 text-sm font-semibold uppercase tracking-wide text-primary-foreground hover:opacity-90"
            >
              Adicionar à sacola
            </button>
            <Link
              to="/loja/$slug/carrinho"
              params={{ slug: tenant.slug }}
              className="rounded-[var(--radius)] border border-border px-6 py-3 text-sm font-semibold uppercase tracking-wide"
            >
              Ver sacola
            </Link>
          </div>
        </div>
      </div>

      {related.length > 0 ? (
        <section>
          <h2 className="mb-4 text-xs font-semibold uppercase tracking-[0.25em] text-muted-foreground">Você também pode gostar</h2>
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
            {related.map((p) => (
              <ProductCard key={p.id} tenantSlug={tenant.slug} product={p} />
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}
