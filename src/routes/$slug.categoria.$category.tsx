import { createFileRoute, getRouteApi, Link } from "@tanstack/react-router";
import { ProductCard, type StorefrontData } from "@/components/storefront";

const storeApi = getRouteApi("/$slug");

export const Route = createFileRoute("/$slug/categoria/$category")({
  head: ({ params }) => ({
    meta: [
      { title: `${params.category} — ${params.slug}` },
      { name: "description", content: `Peças da categoria ${params.category} na loja ${params.slug}.` },
      { property: "og:title", content: `${params.category} — ${params.slug}` },
      { property: "og:description", content: `Peças da categoria ${params.category}.` },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: CategoryPage,
});

function CategoryPage() {
  const data = storeApi.useLoaderData() as unknown as StorefrontData;
  const { category } = Route.useParams();
  const cat = data.categories.find((c) => c.slug === category);
  const products = cat ? data.products.filter((p) => p.category_id === cat.id) : [];

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6">
      <nav className="text-[10px] uppercase tracking-[0.18em] text-foreground/45">
        <Link to="/$slug" params={{ slug: data.tenant.slug }} className="hover:text-foreground">
          {data.tenant.name}
        </Link>
        <span className="px-2">/</span>
        <span>{cat?.name ?? category}</span>
      </nav>

      <h1 className="mt-6 font-heading text-2xl font-semibold uppercase tracking-[0.18em]">
        {cat?.name ?? category}
      </h1>

      {products.length === 0 ? (
        <p className="py-20 text-center text-sm text-foreground/55">Nenhuma peça nesta categoria ainda.</p>
      ) : (
        <div className="mt-10 grid grid-cols-2 gap-x-5 gap-y-12 md:grid-cols-4">
          {products.map((p) => (
            <ProductCard key={p.id} tenantSlug={data.tenant.slug} brand={data.tenant.name} product={p} />
          ))}
        </div>
      )}
    </div>
  );
}
