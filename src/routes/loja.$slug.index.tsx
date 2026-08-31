import { createFileRoute, Link, getRouteApi } from "@tanstack/react-router";
import { ProductCard } from "@/components/storefront/parts";

const storeApi = getRouteApi("/loja/$slug");

export const Route = createFileRoute("/loja/$slug/")({
  head: ({ params }) => ({
    meta: [
      { title: `${params.slug} — loja online` },
      { name: "description", content: `Compre online na loja ${params.slug}. Produtos selecionados e entrega para todo o Brasil.` },
      { property: "og:title", content: `${params.slug} — loja online` },
      { property: "og:description", content: `Compre online na loja ${params.slug}.` },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: StoreHome,
});

function StoreHome() {
  const data = storeApi.useLoaderData();
  const hero = data.sections.find((s) => s.kind === "hero")?.data as
    | { title?: string; subtitle?: string; cta?: { label?: string; href?: string } }
    | undefined;
  const featured = data.products.filter((p) => p.is_featured);
  const rest = data.products.filter((p) => !p.is_featured);

  return (
    <div className="space-y-14 py-8">
      <section className="rounded-[var(--radius)] border border-border bg-muted/40 px-6 py-16 text-center">
        <h1 className="text-3xl font-semibold tracking-tight sm:text-5xl">{hero?.title ?? data.tenant.name}</h1>
        <p className="mx-auto mt-4 max-w-xl text-sm text-muted-foreground sm:text-base">
          {hero?.subtitle ?? data.tenant.description ?? ""}
        </p>
      </section>

      {data.categories.length > 0 ? (
        <section>
          <h2 className="mb-4 text-xs font-semibold uppercase tracking-[0.25em] text-muted-foreground">Categorias</h2>
          <div className="flex gap-3 overflow-x-auto pb-2">
            {data.categories.map((c) => (
              <Link
                key={c.id}
                to="/loja/$slug/categoria/$category"
                params={{ slug: data.tenant.slug, category: c.slug }}
                className="shrink-0 rounded-full border border-border px-5 py-2 text-sm hover:bg-muted"
              >
                {c.name}
              </Link>
            ))}
          </div>
        </section>
      ) : null}

      {featured.length > 0 ? (
        <Grid title="Destaques" slug={data.tenant.slug} products={featured} />
      ) : null}
      {rest.length > 0 ? <Grid title="Todos os produtos" slug={data.tenant.slug} products={rest} /> : null}

      {data.products.length === 0 ? (
        <p className="py-20 text-center text-sm text-muted-foreground">Esta loja ainda não publicou produtos.</p>
      ) : null}
    </div>
  );
}

function Grid({
  title,
  slug,
  products,
}: {
  title: string;
  slug: string;
  products: { id: string; slug: string; title: string; price_cents: number; compare_at_cents: number | null; image_url: string | null }[];
}) {
  return (
    <section>
      <h2 className="mb-4 text-xs font-semibold uppercase tracking-[0.25em] text-muted-foreground">{title}</h2>
      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        {products.map((p) => (
          <ProductCard key={p.id} tenantSlug={slug} product={p} />
        ))}
      </div>
    </section>
  );
}
